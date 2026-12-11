import { jwtDecode } from "jwt-decode";
import { NextRequest, NextResponse } from "next/server";
import configService from "./services/config.service";

// This proxy redirects based on different conditions:
// - Authentication state
// - Setup status
// - Admin privileges
//
// Renamed from `middleware.ts`: Next 16 deprecated that file convention and
// drops it in Next 17.

export const config = {
  matcher: "/((?!api|static|.*\\..*|_next).*)",
};

const API_URL = process.env.API_URL || "http://localhost:8080";

/**
 * The backend config, cached briefly in process.
 *
 * This runs on every navigation that matches above, and used to fetch
 * `/api/configs` each time - so a single page view with a few client-side
 * transitions turned into a burst of backend round-trips, and the whole site
 * stopped working the moment that one request failed.
 *
 * The TTL is deliberately short so an admin's config change still shows up
 * almost immediately. A stale entry is preferred over an error when the
 * backend is briefly unreachable.
 */
const CONFIG_TTL_MS = 5_000;
let cachedConfig: { value: unknown[]; fetchedAt: number } | null = null;
let inFlight: Promise<unknown[]> | null = null;

async function getAppConfig(): Promise<unknown[]> {
  const now = Date.now();

  if (cachedConfig && now - cachedConfig.fetchedAt < CONFIG_TTL_MS) {
    return cachedConfig.value;
  }

  // Collapse concurrent misses into one request rather than stampeding the
  // backend when several navigations land at once.
  if (!inFlight) {
    inFlight = (async () => {
      const response = await fetch(`${API_URL}/api/configs`, {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(
          `GET /api/configs responded ${response.status} ${response.statusText}`,
        );
      }

      const value = (await response.json()) as unknown[];
      cachedConfig = { value, fetchedAt: Date.now() };
      return value;
    })().finally(() => {
      inFlight = null;
    });
  }

  try {
    return await inFlight;
  } catch (error) {
    if (cachedConfig) return cachedConfig.value;
    throw error;
  }
}

export async function proxy(request: NextRequest) {
  const routes = {
    unauthenticated: new Routes(["/auth/*", "/"]),
    public: new Routes([
      "/share/*",
      "/s/*",
      "/upload/*",
      "/error",
      "/imprint",
      "/privacy",
    ]),
    admin: new Routes(["/admin/*"]),
    account: new Routes(["/account*"]),
    disabled: new Routes([]),
  };

  const appConfig = await getAppConfig();

  const getConfig = (key: string) => {
    return configService.get(key, appConfig as never);
  };

  const route = request.nextUrl.pathname;
  let user: { isAdmin: boolean } | null = null;
  const accessToken = request.cookies.get("access_token")?.value;

  try {
    const claims = jwtDecode<{ exp: number; isAdmin: boolean }>(
      accessToken as string,
    );
    if (claims.exp * 1000 > Date.now()) {
      user = claims;
    }
  } catch {
    user = null;
  }

  if (!getConfig("share.allowRegistration")) {
    routes.disabled.routes.push("/auth/signUp");
  }

  if (getConfig("share.allowUnauthenticatedShares")) {
    routes.public.routes = ["*"];
  }

  if (!getConfig("smtp.enabled")) {
    routes.disabled.routes.push("/auth/resetPassword*");
  }

  if (!getConfig("legal.enabled")) {
    routes.disabled.routes.push("/imprint", "/privacy");
  } else {
    if (!getConfig("legal.imprintText") && !getConfig("legal.imprintUrl")) {
      routes.disabled.routes.push("/imprint");
    }
    if (
      !getConfig("legal.privacyPolicyText") &&
      !getConfig("legal.privacyPolicyUrl")
    ) {
      routes.disabled.routes.push("/privacy");
    }
  }

  // prettier-ignore
  const rules = [
    // Disabled routes
    {
      condition: routes.disabled.contains(route),
      path: "/",
    },
     // Authenticated state
     {
      condition: user && routes.unauthenticated.contains(route) && !getConfig("share.allowUnauthenticatedShares"),
      path: "/upload",
    },
    // Unauthenticated state
    {
      condition: !user && !routes.public.contains(route) && !routes.unauthenticated.contains(route),
      path: "/auth/signIn",
    },
    {
      condition: !user && routes.account.contains(route),
      path: "/upload",
    },
    // Admin privileges
    {
      condition: routes.admin.contains(route) && !user?.isAdmin,
      path: "/upload",
    },
    // Home page
    {
      condition: (!getConfig("general.showHomePage") || user) && route == "/",
      path: "/upload",
    },
    // Imprint redirect
    {
      condition: route == "/imprint" && !getConfig("legal.imprintText") && getConfig("legal.imprintUrl"),
      path: getConfig("legal.imprintUrl"),
    },
    // Privacy redirect
    {
      condition: route == "/privacy" && !getConfig("legal.privacyPolicyText") && getConfig("legal.privacyPolicyUrl"),
      path: getConfig("legal.privacyPolicyUrl"),
    },
  ];
  for (const rule of rules) {
    if (rule.condition) {
      let { path } = rule;

      if (path == "/auth/signIn") {
        path = path + "?redirect=" + encodeURIComponent(route);
      }
      return NextResponse.redirect(new URL(path, request.url));
    }
  }
}

// Helper class to check if a route matches a list of routes
class Routes {
   
  constructor(public routes: string[]) {}

  contains(_route: string) {
    for (const route of this.routes) {
      if (new RegExp("^" + route.replace(/\*/g, ".*") + "$").test(_route))
        return true;
    }
    return false;
  }
}
