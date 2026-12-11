import {
  Anchor,
  Button,
  Divider,
  Group,
  Loader,
  PasswordInput,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { yupResolver } from "mantine-form-yup-resolver";
import { showNotification } from "@mantine/notifications";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { TbInfoCircle } from "react-icons/tb";
import { FormattedMessage } from "react-intl";
import * as yup from "yup";
import useConfig from "../../hooks/config.hook";
import useUser from "../../hooks/user.hook";
import useTranslate from "../../hooks/useTranslate.hook";
import authService from "../../services/auth.service";
import { getOAuthIcon, getOAuthUrl } from "../../utils/oauth.util";
import { safeRedirectPath } from "../../utils/router.util";
import toast from "../../utils/toast.util";
import AuthShell from "./AuthShell";

const SignInForm = ({ redirectPath }: { redirectPath: string }) => {
  const config = useConfig();
  const router = useRouter();
  const t = useTranslate();
  const { refreshUser } = useUser();

  const [oauthProviders, setOauthProviders] = useState<string[] | null>(null);
  const [isRedirectingToOauthProvider, setIsRedirectingToOauthProvider] =
    useState(false);

  const validationSchema = yup.object().shape({
    emailOrUsername: yup.string().required(t("common.error.field-required")),
    password: yup.string().required(t("common.error.field-required")),
  });

  const form = useForm({
    initialValues: {
      emailOrUsername: "",
      password: "",
    },
    validate: yupResolver(validationSchema),
  });

  const signIn = async (email: string, password: string) => {
    await authService
      .signIn(email.trim(), password.trim())
      .then(async (response) => {
        if (response.data["loginToken"]) {
          // Prompt the user to enter their totp code
          showNotification({
            icon: <TbInfoCircle />,
            color: "blue",
            radius: "md",
            title: t("signIn.notify.totp-required.title"),
            message: t("signIn.notify.totp-required.description"),
          });
          router.push(
            `/auth/totp/${
              response.data["loginToken"]
            }?redirect=${encodeURIComponent(redirectPath)}`,
          );
        } else {
          await refreshUser();
          router.replace(safeRedirectPath(redirectPath));
        }
      })
      .catch(toast.axiosError);
  };

  useEffect(() => {
    authService
      .getAvailableOAuth()
      .then((providers) => {
        setOauthProviders(providers.data);
        if (
          providers.data.length === 1 &&
          config.get("oauth.disablePassword")
        ) {
          setIsRedirectingToOauthProvider(true);
          router.push(getOAuthUrl(window.location.origin, providers.data[0]));
        }
      })
      .catch(toast.axiosError);
  }, []);

  if (!oauthProviders) return null;

  if (isRedirectingToOauthProvider)
    return (
      <Group align="center" justify="center">
        <Loader size="sm" />
        <Text ta="center">
          <FormattedMessage id="common.text.redirecting" />
        </Text>
      </Group>
    );

  return (
    <AuthShell
      title={<FormattedMessage id="signin.title" />}
      description={
        config.get("share.allowRegistration") ? (
          <FormattedMessage id="signin.description" />
        ) : undefined
      }
      linkLabel={<FormattedMessage id="signin.button.signup" />}
      linkHref="signUp"
    >
      {config.get("oauth.disablePassword") || (
        <form
          onSubmit={form.onSubmit((values) => {
            signIn(values.emailOrUsername, values.password);
          })}
        >
          <TextInput
            label={t("signin.input.email-or-username")}
            placeholder={t("signin.input.email-or-username.placeholder")}
            {...form.getInputProps("emailOrUsername")}
          />
          <PasswordInput
            label={t("signin.input.password")}
            placeholder={t("signin.input.password.placeholder")}
            mt="md"
            {...form.getInputProps("password")}
          />
          {config.get("smtp.enabled") && (
            <Group justify="flex-end" mt="xs">
              <Anchor component={Link} href="/auth/resetPassword" size="xs">
                <FormattedMessage id="resetPassword.title" />
              </Anchor>
            </Group>
          )}
          <Button fullWidth mt="xl" size="md" type="submit">
            <FormattedMessage id="signin.button.submit" />
          </Button>
        </form>
      )}

      {oauthProviders.length > 0 && (
        <Stack mt={config.get("oauth.disablePassword") ? undefined : "xl"}>
          {/*
            Two hand-rolled flexbox rules drew these dividers before, one of
            which branched on the colour scheme by hand. Mantine's own
            Divider does the same job and picks up the theme.
          */}
          <Divider
            label={
              config.get("oauth.disablePassword")
                ? t("signIn.oauth.signInWith")
                : t("signIn.oauth.or")
            }
            labelPosition="center"
          />

          <Stack gap="xs">
            {oauthProviders.map((provider) => (
              <Button
                key={provider}
                component="a"
                title={t(`signIn.oauth.${provider}`)}
                href={getOAuthUrl(window.location.origin, provider)}
                variant="default"
                size="md"
                leftSection={getOAuthIcon(provider)}
                fullWidth
              >
                {t(`signIn.oauth.${provider}`)}
              </Button>
            ))}
          </Stack>
        </Stack>
      )}
    </AuthShell>
  );
};

export default SignInForm;
