import type * as Preset from "@docusaurus/preset-classic";
import type { Config } from "@docusaurus/types";
import { themes as prismThemes } from "prism-react-renderer";

const config: Config = {
  title: "LuciRift Fileshare",
  tagline:
    "A self-hosted file sharing platform and an alternative to WeTransfer.",
  favicon: "img/lucirift-fileshare.svg",

  url: "https://lucirift.github.io",
  baseUrl: "/LuciRift-Share/",
  organizationName: "LuciRift",
  projectName: "LuciRift-Share",

  onBrokenLinks: "throw",
  // A dead anchor is as broken as a dead link, and the default only warns.
  onBrokenAnchors: "throw",
  markdown: {
    hooks: {
      // Moved out of the top level, where it is deprecated and goes away in
      // Docusaurus v4.
      onBrokenMarkdownLinks: "throw",
    },
  },

  i18n: {
    defaultLocale: "en",
    locales: ["en"],
  },

  presets: [
    [
      "classic",
      {
        docs: {
          routeBasePath: "/",
          sidebarPath: "./sidebars.ts",
          editUrl: "https://github.com/LuciRift/LuciRift-Share/edit/main/docs",
        },
        blog: false,
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: "img/lucirift-fileshare.svg",
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: "LuciRift Fileshare",
      logo: {
        alt: "LuciRift Fileshare Logo",
        src: "img/lucirift-fileshare.svg",
      },
      items: [
        {
          href: "https://github.com/LuciRift/LuciRift-Share",
          label: "GitHub",
          position: "right",
        },
      ],
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
