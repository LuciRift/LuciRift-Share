import {
  createTheme,
  type MantineColorsTuple,
  type MantineThemeOverride,
} from "@mantine/core";
import { ACCENT, BRAND, HEADER_HEIGHT } from "./tokens";

/**
 * The LuciRift Fileshare theme.
 *
 * Division of labour between this file and global.style.tsx:
 *
 *   - Here: the design *decisions* Mantine itself understands - palettes,
 *     shades, fonts, radii, spacing, and per-component `defaultProps`. All of
 *     it is plain theme configuration, so it is applied predictably.
 *   - There: the Aurora Glass *appearance* - glass surfaces, glow, focus rings,
 *     hover lift - written against Mantine's documented static classes
 *     (`.mantine-{Component}-{selector}`) and `data-*` attributes.
 *
 * Keeping the appearance in one stylesheet rather than spreading `styles`
 * callbacks across the theme means every surface is defined once and the two
 * colour schemes cannot drift, which is what went wrong with the previous
 * `u.dark` branches.
 */
const theme: MantineThemeOverride = createTheme({
  colors: {
    lucirift: [...BRAND] satisfies MantineColorsTuple,
    aurora: [...ACCENT] satisfies MantineColorsTuple,
  },

  primaryColor: "lucirift",

  /**
   * Light mode stays on index 6 (#00318A): it is the fork's brand colour and
   * `e2e/04-theme.spec.ts` asserts filled controls compute to exactly
   * rgb(0, 49, 138).
   *
   * Dark mode moves to index 4 (#1A66F4). Mantine's default for dark is index
   * 8 (#002261), a near-black navy that disappears into a dark surface - the
   * single biggest reason the old dark mode looked unfinished.
   */
  primaryShade: { light: 6, dark: 4 },

  /**
   * Resolved by next/font in _app.tsx, which self-hosts the files at build
   * time. A self-hosted file-sharing tool should not call Google's CDN on
   * every page view. The fallbacks cover the window before the font loads.
   */
  fontFamily:
    "var(--font-body), -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif",
  fontFamilyMonospace:
    "var(--font-mono), ui-monospace, SFMono-Regular, Menlo, monospace",

  headings: {
    fontFamily: "var(--font-display), var(--font-body), sans-serif",
    fontWeight: "700",
    sizes: {
      h1: { fontSize: "2.5rem", lineHeight: "1.15", fontWeight: "800" },
      h2: { fontSize: "1.875rem", lineHeight: "1.2", fontWeight: "700" },
      h3: { fontSize: "1.5rem", lineHeight: "1.25", fontWeight: "700" },
      h4: { fontSize: "1.25rem", lineHeight: "1.3", fontWeight: "600" },
      h5: { fontSize: "1.0625rem", lineHeight: "1.4", fontWeight: "600" },
      h6: { fontSize: "0.9375rem", lineHeight: "1.4", fontWeight: "600" },
    },
  },

  defaultRadius: "md",

  radius: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1.5rem",
  },

  /**
   * Mapped to the elevation tokens so `shadow="md"` and the glass surfaces
   * agree. The resolver publishes the same values as --lr-elevation-*.
   */
  shadows: {
    xs: "0 1px 2px rgba(10, 22, 48, 0.06)",
    sm: "var(--lr-elevation-sm)",
    md: "var(--lr-elevation-md)",
    lg: "var(--lr-elevation-lg)",
    xl: "var(--lr-elevation-xl)",
  },

  other: {
    headerHeight: HEADER_HEIGHT,
  },

  components: {
    Button: { defaultProps: { radius: "md" } },

    /**
     * `lg` is 34px of visible control. The 44x44 touch minimum is met by an
     * invisible ::after hit area in global.style.tsx rather than by inflating
     * the icon, which would dominate the table rows these sit in.
     */
    ActionIcon: { defaultProps: { radius: "md", size: "lg" } },

    Paper: { defaultProps: { radius: "md" } },
    Card: { defaultProps: { radius: "lg" } },

    Modal: {
      defaultProps: { radius: "lg", centered: true, overlayProps: { blur: 4 } },
    },

    TextInput: { defaultProps: { radius: "md", size: "md" } },
    PasswordInput: { defaultProps: { radius: "md", size: "md" } },
    NumberInput: { defaultProps: { radius: "md", size: "md" } },
    Textarea: { defaultProps: { radius: "md", size: "md" } },
    Select: { defaultProps: { radius: "md", size: "md" } },
    TagsInput: { defaultProps: { radius: "md", size: "md" } },
    MultiSelect: { defaultProps: { radius: "md", size: "md" } },

    /**
     * `tabularNums` matters here: these tables are columns of byte counts and
     * visitor counts, which jitter badly in a proportional font.
     */
    Table: {
      defaultProps: {
        highlightOnHover: true,
        verticalSpacing: "md",
        horizontalSpacing: "md",
        tabularNums: true,
        withRowBorders: true,
      },
    },

    Badge: { defaultProps: { radius: "sm" } },
    Tooltip: { defaultProps: { radius: "sm", withArrow: true } },
    Menu: { defaultProps: { radius: "md", shadow: "lg" } },
    Notification: { defaultProps: { radius: "md" } },
    SegmentedControl: { defaultProps: { radius: "md" } },
    Alert: { defaultProps: { radius: "md", variant: "light" } },
    Progress: { defaultProps: { radius: "xl" } },
    Skeleton: { defaultProps: { radius: "sm" } },
    Loader: { defaultProps: { type: "oval" } },
    Avatar: { defaultProps: { radius: "xl" } },
    Anchor: { defaultProps: { underline: "hover" } },
  },
});

export default theme;
