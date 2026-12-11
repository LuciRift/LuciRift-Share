import createEmotionServer from "@emotion/server/create-instance";
import { ColorSchemeScript } from "@mantine/core";
import { createGetInitialProps } from "@mantine/emotion";
import NextDocument, { Head, Html, Main, NextScript } from "next/document";
import { emotionCache } from "../emotion/cache";

export default function Document() {
  return (
    <Html>
      <Head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" type="image/x-icon" href="/img/favicon.ico" />
        <link rel="apple-touch-icon" href="/img/icons/icon-128x128.png" />

        <meta name="robots" content="noindex" />
        <meta name="theme-color" content="#00318A" />

        {/*
          Applies the stored colour scheme before first paint. Without it the
          page renders light and flips to dark once React hydrates.
        */}
        <ColorSchemeScript defaultColorScheme="auto" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}

const stylesServer = createEmotionServer(emotionCache);

// Replaces `createGetInitialProps()` from @mantine/next, which stopped at
// Mantine 6: emotion's server rendering is now wired up explicitly.
Document.getInitialProps = createGetInitialProps(NextDocument, stylesServer);
