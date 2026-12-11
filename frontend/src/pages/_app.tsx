// Mantine 7 moved its own styles out of a JS-injected global and into real
// stylesheets, so every package whose components are used has to be imported.
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import "@mantine/dropzone/styles.css";

import { Box, Container, MantineProvider, Stack } from "@mantine/core";
import { emotionTransform, MantineEmotionProvider } from "@mantine/emotion";
import { ModalsProvider } from "@mantine/modals";
import { Notifications } from "@mantine/notifications";
import axios from "axios";
import { getCookie } from "cookies-next";
import moment from "moment";
import "moment/min/locales";
import { GetServerSidePropsContext } from "next";
import type { AppProps } from "next/app";
import Head from "next/head";
import { Rubik } from "next/font/google";
import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import { IntlProvider } from "react-intl";
import {
  HydrationBoundary,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import Header from "../components/header/Header";
import { ConfigContext } from "../hooks/config.hook";
import { UserContext } from "../hooks/user.hook";
import { LOCALES } from "../i18n/locales";
import authService from "../services/auth.service";
import configService from "../services/config.service";
import userService from "../services/user.service";
import GlobalStyle from "../styles/global.style";
import globalStyle from "../styles/mantine.style";
import cssVariablesResolver from "../styles/cssVariables";
import Config from "../types/config.type";
import { CurrentUser } from "../types/user.type";
import i18nUtil from "../utils/i18n.util";
import { emotionCache } from "../emotion/cache";
import ColorSchemePreferenceMigration from "../components/core/ColorSchemePreferenceMigration";
import Footer from "../components/footer/Footer";
import PageBackdrop from "../components/core/PageBackdrop";

/**
 * Fonts are loaded through next/font, which downloads them at build time and
 * serves them from this origin. A self-hosted file-sharing tool must not make
 * every visitor's browser call Google's CDN - that would leak the deployment's
 * traffic to a third party and break entirely on an air-gapped install.
 *
 * The build-time fetch happens in the Docker `frontend-builder` stage, which
 * already needs the network for `npm ci`, so this adds no new requirement.
 */

/**
 * Rubik is the LuciRift brand face and carries the whole interface - body and
 * headings alike, exactly as on lucirift.com. What makes a heading read as
 * display type there is weight and tracking, not a second family.
 *
 * The four weights are listed because Rubik's Google entry is served as static
 * instances per weight rather than one variable file.
 */
const fontBody = Rubik({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-body",
});

/**
 * Monospace is reserved for genuine code - fenced blocks inside a share's
 * markdown description - and is the platform stack rather than a webfont:
 * shipping a second family for a case most deployments never hit is not
 * worth the download. Interface figures get `tabular-nums` on Rubik instead,
 * which aligns them without switching typeface mid-sentence.
 */
const MONO_STACK =
  "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace";

const fontFamilies = {
  display: fontBody.style.fontFamily,
  body: fontBody.style.fontFamily,
  mono: MONO_STACK,
};

const excludeDefaultLayoutRoutes = ["/admin/config/[category]"];

function App({ Component, pageProps }: AppProps) {
  const router = useRouter();

  const [queryClient] = useState(() => new QueryClient());

  const [user, setUser] = useState<CurrentUser | null>(pageProps.user);

  const [configVariables, setConfigVariables] = useState<Config[]>(
    pageProps.configVariables,
  );

  // Register the service worker. next-pwa used to inject this; it was removed
  // because it is unmaintained and pulled in a vulnerable build chain. The
  // worker caches nothing - it exists so the app stays installable.
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Installability is a nice-to-have; never surface this to the user.
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(
      async () => await authService.refreshAccessToken(),
      2 * 60 * 1000, // 2 minutes
    );

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!pageProps.language) return;
    const cookieLanguage = getCookie("language");
    if (pageProps.language != cookieLanguage) {
      i18nUtil.setLanguageCookie(pageProps.language);
      if (cookieLanguage) location.reload();
    }
  }, []);

  // Read straight from pageProps. This was `useRef(pageProps.language)`,
  // which captures only the value from the first render - so after a
  // client-side navigation that carried a different language, the ref still
  // held the old one and both `moment` and `IntlProvider` kept the stale
  // locale. A ref also does not trigger a re-render, so listing
  // `language.current` as a useMemo dependency never recomputed anything.
  const language = pageProps.language;
  moment.locale(language);

  // fall back to english if key does not exist
  const i18nMessages = useMemo(
    () => ({
      ...i18nUtil.getLocaleByCode(LOCALES.ENGLISH.code)?.messages,
      ...i18nUtil.getLocaleByCode(language)?.messages,
    }),
    [language],
  );

  return (
    <>
      <Head>
        <meta
          name="viewport"
          content="minimum-scale=1, initial-scale=1, width=device-width, user-scalable=no"
        />
      </Head>
      <QueryClientProvider client={queryClient}>
        <HydrationBoundary state={pageProps.dehydratedState}>
          <IntlProvider
            messages={i18nMessages}
            locale={language}
            defaultLocale={LOCALES.ENGLISH.code}
          >
            <MantineEmotionProvider cache={emotionCache}>
              <MantineProvider
                theme={globalStyle}
                defaultColorScheme="auto"
                stylesTransform={emotionTransform}
                cssVariablesResolver={cssVariablesResolver}
              >
                <GlobalStyle fonts={fontFamilies} />
                <ColorSchemePreferenceMigration />
                <Notifications />
                <ConfigContext.Provider
                  value={{
                    configVariables,
                    refresh: async () => {
                      setConfigVariables(await configService.list());
                    },
                  }}
                >
                  <ModalsProvider>
                    <UserContext.Provider
                      value={{
                        user,
                        refreshUser: async () => {
                          const user = await userService.getCurrentUser();
                          setUser(user);
                          return user;
                        },
                      }}
                    >
                      {excludeDefaultLayoutRoutes.includes(router.pathname) ? (
                        /* The admin configuration route brings its own AppShell,
                         which already provides the header, navigation and
                         <main> landmark. */
                        <Component {...pageProps} />
                      ) : (
                        <>
                          {/* Decoration on its own fixed layer, behind
                            everything and outside the scroll context. */}
                          <PageBackdrop />
                          <Stack
                            justify="space-between"
                            /* Positioned so the content sits above the
                             backdrop layer without either needing a high
                             z-index. */
                            style={{
                              minHeight: "100vh",
                              position: "relative",
                              zIndex: 1,
                            }}
                          >
                            <div>
                              <Header />
                              {/* The default layout had no landmark at all, so
                                keyboard and screen reader users could not skip
                                the navigation. */}
                              <Box component="main" id="main">
                                <Container size="lg">
                                  <Component {...pageProps} />
                                </Container>
                              </Box>
                            </div>
                            <Footer />
                          </Stack>
                        </>
                      )}
                    </UserContext.Provider>
                  </ModalsProvider>
                </ConfigContext.Provider>
              </MantineProvider>
            </MantineEmotionProvider>
          </IntlProvider>
        </HydrationBoundary>
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </>
  );
}

// Fetch user and config variables on server side when the first request is made
// These will get passed as a page prop to the App component and stored in the contexts
App.getInitialProps = async ({ ctx }: { ctx: GetServerSidePropsContext }) => {
  let pageProps: {
    user?: CurrentUser;
    configVariables?: Config[];
    route?: string;
    language?: string;
  } = {
    route: ctx.resolvedUrl,
  };

  if (ctx.req) {
    const apiURL = process.env.API_URL || "http://localhost:8080";
    const cookieHeader = ctx.req.headers.cookie;

    pageProps.user = await axios(`${apiURL}/api/users/me`, {
      headers: { cookie: cookieHeader },
    })
      .then((res) => res.data)
      .catch(() => null);

    pageProps.configVariables = (await axios(`${apiURL}/api/configs`)).data;

    pageProps.route = ctx.req.url;

    const requestLanguage = i18nUtil.getLanguageFromAcceptHeader(
      ctx.req.headers["accept-language"],
    );

    pageProps.language = ctx.req.cookies["language"] ?? requestLanguage;
  }
  return { pageProps };
};

export default App;
