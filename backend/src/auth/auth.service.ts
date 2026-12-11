import {
  BadRequestException,
  ForbiddenException,
  forwardRef,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { User } from "@prisma/client";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import * as argon from "argon2";
import * as crypto from "crypto";
import { Request, Response } from "express";
import moment from "moment";
import { ConfigService } from "src/config/config.service";
import { EmailService } from "src/email/email.service";
import { PrismaService } from "src/prisma/prisma.service";
import { OAuthService } from "../oauth/oauth.service";
import { GenericOidcProvider } from "../oauth/provider/genericOidc.provider";
import { UserSevice } from "../user/user.service";
import { AuthRegisterDTO } from "./dto/authRegister.dto";
import { AuthSignInDTO } from "./dto/authSignIn.dto";
import { LdapService } from "./ldap.service";

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private config: ConfigService,
    private emailService: EmailService,
    private ldapService: LdapService,
    private userService: UserSevice,
    @Inject(forwardRef(() => OAuthService)) private oAuthService: OAuthService,
  ) { }
  private readonly logger = new Logger(AuthService.name);

  async signUp(dto: AuthRegisterDTO, ip: string, isAdmin?: boolean) {
    const isFirstUser = (await this.prisma.user.count()) == 0;

    const hash = dto.password ? await argon.hash(dto.password) : null;
    try {
      const user = await this.prisma.user.create({
        data: {
          email: dto.email,
          username: dto.username,
          password: hash,
          isAdmin: isAdmin ?? isFirstUser,
        },
      });

      const { refreshToken, refreshTokenId } = await this.createRefreshToken(
        user.id,
      );
      const accessToken = await this.createAccessToken(user, refreshTokenId);

      this.logger.log(`User ${user.email} signed up from IP ${ip}`);
      return { accessToken, refreshToken, user };
    } catch (e) {
      if (e instanceof PrismaClientKnownRequestError && e.code == "P2002") {
        const duplicatedField: string = e.meta.target[0];
        throw new BadRequestException(
          `A user with this ${duplicatedField} already exists`,
        );
      }

      // Rethrow anything else. These blocks used to fall through and return
      // undefined, so a genuine database failure surfaced as a confusing
      // downstream TypeError instead of an error naming its cause.
      throw e;
    }
  }

  async signIn(dto: AuthSignInDTO, ip: string) {
    if (!dto.email && !dto.username) {
      throw new BadRequestException("Email or username is required");
    }

    if (!this.config.get("oauth.disablePassword")) {
      const user = await this.prisma.user.findFirst({
        where: {
          OR: [{ email: dto.email }, { username: dto.username }],
        },
      });

      if (user?.password) {
        if (await argon.verify(user.password, dto.password)) {
          this.logger.log(
            `Successful password login for user ${user.email} from IP ${ip}`,
          );
          return this.generateToken(user);
        }
      } else {
        // Spend the same work as a real verification would. Skipping it when
        // no account matched made the response measurably faster for unknown
        // addresses, which is a usable account-enumeration oracle.
        await this.verifyAgainstDummyHash(dto.password);
      }
    }

    if (this.config.get("ldap.enabled")) {
      /*
       * E-mail-like user credentials are passed as the email property
       * instead of the username. Since the username format does not matter
       * when searching for users in LDAP, we simply use the username
       * in whatever format it is provided.
       */
      const ldapUsername = dto.username || dto.email;
      this.logger.debug(`Trying LDAP login for user ${ldapUsername}`);
      const ldapUser = await this.ldapService.authenticateUser(
        ldapUsername,
        dto.password,
      );
      if (ldapUser) {
        const user = await this.userService.findOrCreateFromLDAP(dto, ldapUser);
        this.logger.log(
          `Successful LDAP login for user ${ldapUsername} (${user.id}) from IP ${ip}`,
        );
        return this.generateToken(user);
      }
    }

    this.logger.log(
      `Failed login attempt for user ${dto.email || dto.username} from IP ${ip}`,
    );
    throw new UnauthorizedException("Wrong email or password");
  }

  async generateToken(user: User, oauth?: { idToken?: string }) {
    // TODO: Make all old loginTokens invalid when a new one is created
    // Check if the user has TOTP enabled
    if (user.totpVerified && !(oauth && this.config.get("oauth.ignoreTotp"))) {
      const loginToken = await this.createLoginToken(user.id);

      return { loginToken };
    }

    const { refreshToken, refreshTokenId } = await this.createRefreshToken(
      user.id,
      oauth?.idToken,
    );
    const accessToken = await this.createAccessToken(user, refreshTokenId);

    return { accessToken, refreshToken };
  }

  async requestResetPassword(email: string) {
    if (this.config.get("oauth.disablePassword"))
      throw new ForbiddenException("Password sign in is disabled");

    const user = await this.prisma.user.findFirst({
      where: { email },
      include: { resetPasswordToken: true },
    });

    if (!user) return;

    if (user.ldapDN) {
      // Returns quietly, like the unknown-address path above. Throwing a
      // distinct 400 here told an unauthenticated caller both that the
      // address existed and that it was LDAP-backed, while an address that
      // did not exist got a 202.
      this.logger.log(
        `Ignoring password reset request for LDAP user ${email}`,
      );
      return;
    }

    // Delete old reset password token
    if (user.resetPasswordToken) {
      await this.prisma.resetPasswordToken.delete({
        where: { token: user.resetPasswordToken.token },
      });
    }

    const { token } = await this.prisma.resetPasswordToken.create({
      data: {
        expiresAt: moment().add(1, "hour").toDate(),
        user: { connect: { id: user.id } },
      },
    });

    this.emailService.sendResetPasswordEmail(user.email, token);
  }

  async resetPassword(token: string, newPassword: string) {
    if (this.config.get("oauth.disablePassword"))
      throw new ForbiddenException("Password sign in is disabled");

    // `expiresAt` is part of the lookup. Nothing checked it before, and the
    // only thing removing stale rows is an hourly cron, so a leaked token
    // stayed usable for up to an hour past the expiry it was issued with.
    const user = await this.prisma.user.findFirst({
      where: {
        resetPasswordToken: { token, expiresAt: { gt: new Date() } },
      },
    });

    if (!user) throw new BadRequestException("Token invalid or expired");

    const newPasswordHash = await argon.hash(newPassword);

    await this.prisma.resetPasswordToken.delete({
      where: { token },
    });

    await this.prisma.user.update({
      where: { id: user.id },
      data: { password: newPasswordHash },
    });
  }

  async updatePassword(user: User, newPassword: string, oldPassword?: string) {
    const isPasswordValid =
      !user.password || (await argon.verify(user.password, oldPassword));

    if (!isPasswordValid) throw new ForbiddenException("Invalid password");

    const hash = await argon.hash(newPassword);

    await this.prisma.refreshToken.deleteMany({
      where: { userId: user.id },
    });

    await this.prisma.user.update({
      where: { id: user.id },
      data: { password: hash },
    });

    return this.createRefreshToken(user.id);
  }

  async createAccessToken(user: User, refreshTokenId: string) {
    return this.jwtService.sign(
      {
        sub: user.id,
        email: user.email,
        isAdmin: user.isAdmin,
        refreshTokenId,
      },
      {
        expiresIn: "15min",
        secret: this.config.get("internal.jwtSecret"),
      },
    );
  }

  async signOut(accessToken: string) {
    const { refreshTokenId } =
      (this.jwtService.decode(accessToken) as {
        refreshTokenId: string;
      }) || {};

    if (!refreshTokenId) {
      return;
    }

    const oauthIDToken = await this.prisma.refreshToken
      .findFirst({
        select: { oauthIDToken: true, userId: true },
        where: { id: refreshTokenId },
      })
      .then((refreshToken) => {
        this.logger.debug(`Sign out for user ${refreshToken?.userId} `)
        return refreshToken?.oauthIDToken
      })
      .catch((e) => {
        // Ignore error if refresh token doesn't exist
        if (e.code != "P2025") throw e;
      });
    await this.prisma.refreshToken
      .delete({ where: { id: refreshTokenId } })
      .catch((e) => {
        // Ignore error if refresh token doesn't exist
        if (e.code != "P2025") throw e;
      });

    if (typeof oauthIDToken === "string") {
      const [providerName, idTokenHint] = oauthIDToken.split(":");
      const provider = this.oAuthService.availableProviders()[providerName];
      let signOutFromProviderSupportedAndActivated = false;
      try {
        signOutFromProviderSupportedAndActivated = this.config.get(
          `oauth.${providerName}-signOut`,
        );
      } catch (_) {
        // Ignore error if the provider is not supported or if the provider sign out is not activated
      }
      if (
        provider instanceof GenericOidcProvider &&
        signOutFromProviderSupportedAndActivated
      ) {
        const configuration = await provider.getConfiguration();
        if (URL.canParse(configuration.end_session_endpoint)) {
          const redirectURI = new URL(configuration.end_session_endpoint);
          redirectURI.searchParams.append(
            "post_logout_redirect_uri",
            this.config.get("general.appUrl"),
          );
          redirectURI.searchParams.append("id_token_hint", idTokenHint);
          redirectURI.searchParams.append(
            "client_id",
            this.config.get(`oauth.${providerName}-clientId`),
          );
          return redirectURI.toString();
        }
      }
    }
  }

  async refreshAccessToken(refreshToken: string) {
    const refreshTokenMetaData = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!refreshTokenMetaData || refreshTokenMetaData.expiresAt < new Date())
      throw new UnauthorizedException();

    return this.createAccessToken(
      refreshTokenMetaData.user,
      refreshTokenMetaData.id,
    );
  }

  async createRefreshToken(userId: string, idToken?: string) {
    const sessionDuration = this.config.get("general.sessionDuration");
    const { id, token } = await this.prisma.refreshToken.create({
      data: {
        userId,
        expiresAt: moment()
          .add(sessionDuration.value, sessionDuration.unit)
          .toDate(),
        oauthIDToken: idToken,
      },
    });

    return { refreshTokenId: id, refreshToken: token };
  }

  async createLoginToken(userId: string) {
    const loginToken = (
      await this.prisma.loginToken.create({
        data: { userId, expiresAt: moment().add(5, "minutes").toDate() },
      })
    ).token;

    return loginToken;
  }

  addTokensToResponse(
    response: Response,
    refreshToken?: string,
    accessToken?: string,
  ) {
    const isSecure = this.config.get("general.secureCookies");
    if (accessToken) {
      const maxAge = 1000 * 60 * 60 * 24 * 30 * 3; // 3 months

      // httpOnly: the access token is a bearer credential, and leaving it
      // readable from JavaScript meant any XSS anywhere on the origin could
      // lift a live session. Nothing on the client needs the token itself -
      // the only reader was the refresh timer, which needs the expiry.
      response.cookie("access_token", accessToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: isSecure,
        maxAge,
      });

      // The expiry alone, readable by the client so it can decide when to
      // refresh. This discloses nothing: it is a timestamp, not a credential.
      const expiresAt = this.jwtService.decode(accessToken)?.exp;
      response.cookie(
        "session_expires_at",
        String(expiresAt ? expiresAt * 1000 : Date.now() + maxAge),
        {
          httpOnly: false,
          sameSite: "lax",
          secure: isSecure,
          maxAge,
        },
      );
    }
    if (refreshToken) {
      const now = moment();
      const sessionDuration = this.config.get("general.sessionDuration");
      const maxAge = moment(now)
        .add(sessionDuration.value, sessionDuration.unit)
        .diff(now);
      response.cookie("refresh_token", refreshToken, {
        path: "/api/auth/token",
        httpOnly: true,
        sameSite: "strict",
        secure: isSecure,
        maxAge,
      });
    }
  }

  /**
   * Returns the user id if the user is logged in, null otherwise
   */
  async getIdOfCurrentUser(request: Request): Promise<string | null> {
    if (!request.cookies.access_token) return null;
    try {
      const payload = await this.jwtService.verifyAsync(
        request.cookies.access_token,
        {
          secret: this.config.get("internal.jwtSecret"),
        },
      );
      return payload.sub;
    } catch {
      return null;
    }
  }

  async verifyPassword(user: User, password: string) {
    if (!user.password && this.config.get("ldap.enabled")) {
      // Awaited. `!!this.ldapService.authenticateUser(...)` coerced a Promise,
      // which is always truthy, so this branch accepted any password at all
      // for an LDAP-backed account with no local password hash.
      return !!(await this.ldapService.authenticateUser(
        user.username,
        password,
      ));
    }

    if (!user.password) return false;

    return argon.verify(user.password, password);
  }

  /**
   * Verifies the supplied password against a throwaway hash.
   *
   * Used to keep the cost of a failed sign-in the same whether or not the
   * account exists. The hash is of a random value, so this can never succeed;
   * only the time it takes matters.
   */
  private dummyPasswordHash: Promise<string> | null = null;

  private async verifyAgainstDummyHash(password: string) {
    if (!this.dummyPasswordHash) {
      this.dummyPasswordHash = argon.hash(
        crypto.randomBytes(32).toString("hex"),
      );
    }

    try {
      await argon.verify(await this.dummyPasswordHash, password ?? "");
    } catch {
      // Expected: there is nothing to match.
    }
  }
}
