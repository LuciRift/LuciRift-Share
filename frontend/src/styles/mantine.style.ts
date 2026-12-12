import {
  createTheme,
  type MantineColorsTuple,
  type MantineThemeOverride,
} from "@mantine/core";
import { BRAND, HEADER_HEIGHT, NEUTRAL, PAGE, RADIUS } from "./tokens";

/**
 * The LuciRift Share theme.
 *
 * Division of labour between this file and global.style.tsx:
 *
 *   - Here: the design *decisions* Mantine itself understands - palettes,
 *     shades, fonts, radii, spacing, and per-component `defaultProps`. All of
 *     it is plain theme configuration, so it is applied predictably.
 *   - There: the *appearance* - glass surfaces, the action glow, focus rings,
 *     hover lift - written against Mantine's documented static classes
 *     (`.mantine-{Component}-{selector}`) and `data-*` attributes.
 *
 * Keeping the appearance in one stylesheet rather than spreading `styles`
 * callbacks across the theme means every surface is defined once and the two
 * colour schemes cannot drift.
 */

/**
 * Mantine reads specific indices of the `dark` tuple for scheme chrome:
 * index 7 is the body background, 6 the raised/input surface, 4 the dimmed
 * text, 0 the brightest text. Zinc, to match lucirift.com - Mantine's stock
 * dark tuple is a blue-grey that reads as navy next to a true near-black
 * page, which is what made the old dark mode look like a different product.
 */
const DARK: MantineColorsTuple = [
  "#FAFAFA",
  "#E4E4E7",
  "#D4D4D8",
  "#A1A1AA",
  "#71717A",
  "#3F3F46",
  "#27272A",
  PAGE.dark, // body background - #09090B
  "#0C0C0F",
  "#060608",
];

const theme: MantineThemeOverride = createTheme({
  colors: {
    lucirift: [...BRAND] satisfies MantineColorsTuple,
    gray: [...NEUTRAL] satisfies MantineColorsTuple,
    dark: DARK,
  },

  primaryColor: "lucirift",

  /**
   * Light mode stays on index 6 (#00318A): it is `--accent` on lucirift.com
   * and `e2e/04-theme.spec.ts` asserts filled controls compute to exactly
   * rgb(0, 49, 138).
   *
   * Dark mode moves to index 4 (#476BAB), which is the fill the site's own
   * primary button paints on its near-black page. #00318A there is close to
   * invisible.
   */
  primaryShade: { light: 6, dark: 4 },

  /**
   * Rubik, the LuciRift brand face, resolved by next/font in _app.tsx - which
   * self-hosts the files at build time. A self-hosted file-sharing tool
   * should not call Google's CDN on every page view. The fallbacks cover the
   * window before the font loads.
   *
   * There is no separate display face: the site sets its headings in Rubik
   * too, and the weight and tracking below are what make them read as
   * display type. Monospace is kept for genuine code - fenced blocks in
   * markdown descriptions - and nothing else.
   */
  fontFamily:
    "var(--font-body), -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif",
  fontFamilyMonospace:
    "var(--font-mono), ui-monospace, SFMono-Regular, Menlo, monospace",

  /**
   * Weight 600 throughout, not 700/800. The site's headings are semibold and
   * tightly tracked rather than heavy, which is what lets a 72px hero sit on
   * a page without shouting. Negative tracking scales with size: it matters
   * at display sizes and hurts legibility at small ones.
   */
  headings: {
    fontFamily: "var(--font-display), var(--font-body), sans-serif",
    fontWeight: "600",
    sizes: {
      h1: {
        fontSize: "clamp(2rem, 1.4rem + 2.4vw, 3rem)",
        lineHeight: "1.05",
        fontWeight: "600",
      },
      h2: { fontSize: "1.875rem", lineHeight: "1.2", fontWeight: "600" },
      h3: { fontSize: "1.5rem", lineHeight: "1.25", fontWeight: "600" },
      h4: { fontSize: "1.125rem", lineHeight: "1.4", fontWeight: "600" },
      h5: { fontSize: "1rem", lineHeight: "1.45", fontWeight: "600" },
      h6: { fontSize: "0.875rem", lineHeight: "1.45", fontWeight: "600" },
    },
  },

  defaultRadius: "md",

  /**
   * Two shapes and nothing in between, as on the site: `xl` is the 24px card
   * and `md` the 14px control. `round` is the pill - buttons, nav links,
   * badges and avatars all use it.
   */
  radius: {
    xs: RADIUS.chip,
    sm: "12px",
    md: RADIUS.control,
    lg: RADIUS.panel,
    xl: RADIUS.card,
  },

  /**
   * Mapped onto the one glass shadow so `shadow="md"` and a glass surface
   * agree. The site uses a single elevation recipe; depth comes from the
   * inset top edge, not from a stack of shadows.
   */
  shadows: {
    xs: "0 1px 2px rgba(0, 0, 0, 0.08)",
    sm: "var(--lr-glass-shadow)",
    md: "var(--lr-glass-shadow)",
    lg: "var(--lr-glass-shadow-hover)",
    xl: "var(--lr-glass-shadow-hover)",
  },

  other: {
    headerHeight: HEADER_HEIGHT,
  },

  components: {
    /** Pills. The site has no square buttons anywhere. */
    Button: { defaultProps: { radius: "xl" } },

    /**
     * `lg` is 34px of visible control. The 44x44 touch minimum is met by an
     * invisible ::after hit area in global.style.tsx rather than by inflating
     * the icon, which would dominate the table rows these sit in.
     */
    ActionIcon: { defaultProps: { radius: "xl", size: "lg" } },

    Paper: { defaultProps: { radius: "xl" } },
    Card: { defaultProps: { radius: "xl" } },

    Modal: {
      defaultProps: { radius: "xl", centered: true, overlayProps: { blur: 6 } },
    },
    Drawer: { defaultProps: { radius: "xl" } },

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

    Badge: { defaultProps: { radius: "xl" } },
    Chip: { defaultProps: { radius: "xl" } },
    Tooltip: { defaultProps: { radius: "md", withArrow: true } },
    Menu: { defaultProps: { radius: "lg", shadow: "lg" } },
    Notification: { defaultProps: { radius: "lg" } },
    SegmentedControl: { defaultProps: { radius: "xl" } },
    Alert: { defaultProps: { radius: "lg", variant: "light" } },
    Progress: { defaultProps: { radius: "xl" } },
    Skeleton: { defaultProps: { radius: "md" } },
    Loader: { defaultProps: { type: "oval" } },
    Avatar: { defaultProps: { radius: "xl" } },
    Anchor: { defaultProps: { underline: "hover" } },
  },
});

export default theme;
