/**
 * The single source of truth for the LuciRift design language.
 *
 * Every value here was measured off lucirift.com rather than invented, so the
 * file share reads as the same product as the main site: one typeface, one
 * glass recipe, pill geometry, and a near-black page the content floats on.
 *
 * Everything visual resolves back to this file: the Mantine theme
 * (mantine.style.ts) consumes the scales, and the CSS variable resolver
 * (cssVariables.ts) turns the scheme-dependent halves into custom properties.
 * Components read those properties rather than literal colours, which is what
 * keeps light and dark in step.
 */

/**
 * The LuciRift brand ramp, lightest first, as Mantine requires.
 *
 * Two indices are load-bearing and were taken from the live site:
 *
 *   - #00318A at index 6 is `--accent` on lucirift.com, and the shade Mantine
 *     picks for the light scheme. `e2e/04-theme.spec.ts` asserts that filled
 *     controls compute to exactly rgb(0, 49, 138) in light mode.
 *   - #476BAB at index 4 is the colour the site's primary button actually
 *     paints in dark mode. Pure #00318A on a near-black page is close to
 *     invisible, which is why the site lightens it rather than reusing it.
 *
 * #002B79 at index 7 is the site's `--accent-hover`.
 */
export const BRAND = [
  "#EEF2F9",
  "#D6DFEF",
  "#AFC0DE",
  "#7D97C6",
  "#476BAB", // dark-scheme primary - the site's own dark button fill
  "#2A5099",
  "#00318A", // --accent - light-scheme primary, pinned by the e2e colour contract
  "#002B79", // --accent-hover
  "#002364",
  "#001B4D",
] as const;

/**
 * The neutral ramp. Zinc, matching the site - a touch cooler than Mantine's
 * stock gray, which is what stops the near-black page from looking brown.
 * Index 4 (#A1A1AA) is the site's muted text colour on dark, index 6
 * (#52525B) its muted text on light.
 */
export const NEUTRAL = [
  "#FAFAFA",
  "#F4F4F5",
  "#E4E4E7",
  "#D4D4D8",
  "#A1A1AA", // --fg-muted, dark scheme
  "#71717A",
  "#52525B", // --fg-muted, light scheme
  "#3F3F46",
  "#27272A",
  "#18181B",
] as const;

/** The page base. Not applied to `body`: `e2e/04-theme.spec.ts` pins light
 *  mode's body to pure white, so the tint lives on the fixed backdrop layer. */
export const PAGE = {
  light: "#F4F4F6",
  dark: "#09090B",
} as const;

export const INK = {
  light: { fg: "#09090B", muted: NEUTRAL[6] },
  dark: { fg: "#FAFAFA", muted: NEUTRAL[4] },
} as const;

/**
 * Durations, in ms, matching the site's four tiers. Distinct values on
 * purpose: one duration for every transition is the anti-pattern the design
 * guidance calls out.
 */
export const DURATION = {
  /** Nav links and colour-only shifts. */
  instant: 150,
  /** The default for buttons, inputs, icons. */
  fast: 200,
  /** Surfaces lifting on hover, panels expanding. */
  medium: 300,
  /** Scroll reveals. */
  slow: 700,
} as const;

export const EASING = {
  /** Decelerating. The site's card-hover and reveal curve. */
  out: "cubic-bezier(0, 0, 0.2, 1)",
  /** Accelerating - things leaving. Exits run faster than entrances. */
  in: "cubic-bezier(0.4, 0, 1, 1)",
  /** The site's default for interactive state changes. */
  standard: "cubic-bezier(0.4, 0, 0.2, 1)",
  /** A restrained overshoot, for the share-ready celebration only. */
  spring: "cubic-bezier(0.34, 1.4, 0.64, 1)",
} as const;

/**
 * The glass recipe - one recipe, reused by every raised surface: the header
 * pill, cards, menus, modals, secondary buttons and eyebrow chips. Reusing a
 * single recipe is most of what makes the site feel coherent, so nothing here
 * should be varied per component.
 *
 * `blur(24px) saturate(1.5)` is the site's exact filter. The saturation boost
 * is what keeps colour under the glass from going grey.
 *
 * Opacity is deliberately high. Translucency is why glassmorphism carries a
 * conditional accessibility rating: thin glass drags body text under 4.5:1.
 */
export const GLASS = {
  filter: "blur(24px) saturate(1.5)",
  light: {
    bg: "rgba(255, 255, 255, 0.72)",
    bgSolid: "rgba(255, 255, 255, 0.95)",
    bgSubtle: "rgba(255, 255, 255, 0.5)",
    /** The accent at low alpha, not a grey - it tints the hairline blue. */
    border: "rgba(5, 42, 110, 0.3)",
    borderStrong: "rgba(5, 42, 110, 0.45)",
    shadow:
      "inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 1px 2px rgba(0, 0, 0, 0.035), 0 12px 32px -12px rgba(0, 0, 0, 0.06)",
    shadowHover:
      "inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 1px 2px rgba(0, 0, 0, 0.05), 0 20px 44px -16px rgba(0, 0, 0, 0.12)",
    /** The washed-out fill behind hovered rows and active nav pills. */
    hover: "rgba(9, 9, 11, 0.045)",
    active: "rgba(9, 9, 11, 0.07)",
  },
  dark: {
    bg: "rgba(24, 24, 27, 0.55)",
    bgSolid: "rgba(24, 24, 27, 0.92)",
    bgSubtle: "rgba(24, 24, 27, 0.35)",
    border: "rgba(94, 126, 183, 0.39)",
    borderStrong: "rgba(94, 126, 183, 0.55)",
    shadow:
      "inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 1px 2px rgba(0, 0, 0, 0.27), 0 12px 32px -12px rgba(0, 0, 0, 0.45)",
    shadowHover:
      "inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 1px 2px rgba(0, 0, 0, 0.3), 0 20px 44px -16px rgba(0, 0, 0, 0.6)",
    hover: "rgba(255, 255, 255, 0.06)",
    active: "rgba(255, 255, 255, 0.09)",
  },
} as const;

/**
 * The fixed page backdrop: a soft overhead wash plus two faint corner lights.
 * It sits on its own layer behind the content, never on `body` - the theme
 * test pins light mode's body to pure white, and a background on `body` would
 * also drag the wash into the page's scroll context.
 */
export const BACKDROP = {
  light: [
    "radial-gradient(960px 576px at 50% -192px, rgba(255, 255, 255, 0.9), rgba(0, 0, 0, 0) 70%)",
    "radial-gradient(640px 480px at 100% 10%, rgba(9, 9, 11, 0.035), rgba(0, 0, 0, 0) 70%)",
    "radial-gradient(640px 480px at 0% 70%, rgba(9, 9, 11, 0.03), rgba(0, 0, 0, 0) 70%)",
  ].join(", "),
  dark: [
    "radial-gradient(960px 576px at 50% -224px, rgba(255, 255, 255, 0.07), rgba(0, 0, 0, 0) 70%)",
    "radial-gradient(640px 480px at 100% 10%, rgba(255, 255, 255, 0.024), rgba(0, 0, 0, 0) 70%)",
    "radial-gradient(640px 480px at 0% 70%, rgba(255, 255, 255, 0.02), rgba(0, 0, 0, 0) 70%)",
  ].join(", "),
} as const;

/**
 * The hairline grid behind the page head. Masked to a radial falloff so it
 * fades out before it reaches the content and never competes with text.
 */
export const GRID = {
  size: "56px",
  mask: "radial-gradient(70% 60% at 50% 0, #000 30%, rgba(0, 0, 0, 0) 75%)",
  light: "rgba(9, 9, 11, 0.055)",
  dark: "rgba(255, 255, 255, 0.08)",
} as const;

/**
 * The primary action treatment: a solid accent fill, a top-down sheen, a
 * bright inset top edge and a coloured drop glow. The glow is a box-shadow
 * and the sheen a background *image*, so `background-color` stays the exact
 * brand value the e2e colour contract asserts.
 */
export const ACTION = {
  sheen:
    "linear-gradient(180deg, rgba(255, 255, 255, 0.18) 0%, rgba(255, 255, 255, 0) 100%)",
  light: {
    shadow:
      "inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 1px 2px rgba(0, 0, 0, 0.18), 0 8px 20px -8px rgba(0, 49, 138, 0.55)",
    shadowHover:
      "inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 1px 2px rgba(0, 0, 0, 0.2), 0 12px 28px -8px rgba(0, 49, 138, 0.7)",
    focus: "rgba(0, 49, 138, 0.5)",
  },
  dark: {
    shadow:
      "inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 1px 2px rgba(0, 0, 0, 0.18), 0 8px 20px -8px rgba(71, 107, 171, 0.7)",
    shadowHover:
      "inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 1px 2px rgba(0, 0, 0, 0.2), 0 12px 28px -8px rgba(71, 107, 171, 0.85)",
    focus: "rgba(125, 151, 198, 0.6)",
  },
} as const;

/**
 * Radii. The site is built from two shapes and nothing in between: pills for
 * anything you click, and a generous 24px for anything you read inside.
 */
export const RADIUS = {
  pill: "9999px",
  card: "24px",
  panel: "16px",
  control: "14px",
  chip: "10px",
} as const;

/** Height of the floating header pill, shared by the header itself and the
 *  scroll-padding that keeps anchored content clear of it. */
export const HEADER_HEIGHT = 64;

/** The site's content measure: 92rem with a 24px gutter. */
export const CONTAINER_WIDTH = "1472px";

/** Comfortable reading measure for prose. The guidance puts it at 65-75
 *  characters. */
export const PROSE_WIDTH = "68ch";

/** The minimum touch target. Mantine's `ActionIcon` defaults well below this,
 *  so the theme raises the default size and components honour this value. */
export const TOUCH_TARGET = 44;
