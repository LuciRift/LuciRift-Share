/**
 * The single source of truth for the "Aurora Glass" design language.
 *
 * Everything visual in the app resolves back to this file: the Mantine theme
 * (mantine.style.ts) consumes the scales, and the CSS variable resolver
 * (cssVariables.ts) turns the scheme-dependent halves into custom properties.
 * Components read those properties rather than literal colours, which is what
 * keeps light and dark in step - the old styles branched on `u.dark` in a
 * dozen places and drifted.
 */

/**
 * The LuciRift brand ramp, lightest first, as Mantine requires.
 *
 * #00318A sits at index 6 and must stay there: it is Mantine's default
 * `primaryShade` for the light scheme, and `e2e/04-theme.spec.ts` asserts that
 * filled controls compute to exactly rgb(0, 49, 138) in light mode.
 *
 * Index 4 (#1A66F4) is the dark-scheme shade - see `primaryShade` in the theme.
 * Mantine would otherwise default to index 8 (#002261), a near-black navy that
 * reads as muddy against a dark surface and is the main reason the previous
 * dark mode looked unfinished.
 */
export const BRAND = [
  "#E5EEFF",
  "#C3D8FE",
  "#93B7FB",
  "#5991F7",
  "#1A66F4", // dark-scheme primary
  "#0449C8",
  "#00318A", // brand - light-scheme primary, pinned by the e2e colour contract
  "#002975",
  "#002261",
  "#001B4D",
] as const;

/**
 * A violet companion ramp. Used only for gradient accents and aurora blobs, so
 * it never carries text on its own and needs no contrast guarantee of its own.
 */
export const ACCENT = [
  "#F3EBFF",
  "#E0CCFF",
  "#C7A3FF",
  "#AB75FF",
  "#9450FF",
  "#7E34F5",
  "#6D28D9",
  "#5B21B6",
  "#4C1D95",
  "#3B1676",
] as const;

/** Durations, in ms. Distinct values on purpose: one duration for every
 *  transition is the anti-pattern the design guidance calls out. */
export const DURATION = {
  /** Colour and opacity shifts on hover. */
  instant: 120,
  /** The default for buttons, links, inputs. */
  fast: 180,
  /** Surfaces appearing, panels expanding. */
  medium: 240,
  /** Page-level reveals and the share-ready celebration. */
  slow: 380,
} as const;

export const EASING = {
  /** Decelerating - things entering the screen. */
  out: "cubic-bezier(0.16, 1, 0.3, 1)",
  /** Accelerating - things leaving. Exits run faster than entrances. */
  in: "cubic-bezier(0.4, 0, 1, 1)",
  standard: "cubic-bezier(0.4, 0, 0.2, 1)",
  /** A restrained overshoot for the staggered list reveals. */
  spring: "cubic-bezier(0.34, 1.4, 0.64, 1)",
} as const;

/**
 * Glass recipe, per colour scheme.
 *
 * `blur` stays modest and is applied to a small number of large surfaces
 * (header, cards, modals) rather than every element - backdrop-filter is cheap
 * per the style's performance rating but still composites.
 *
 * Opacity is deliberately high. Translucency is why glassmorphism carries a
 * conditional accessibility rating: thin glass lets the aurora bleed through
 * and drags body text under 4.5:1.
 */
export const GLASS = {
  blur: "16px",
  blurStrong: "24px",
  light: {
    bg: "rgba(255, 255, 255, 0.72)",
    bgSolid: "rgba(255, 255, 255, 0.92)",
    bgSubtle: "rgba(255, 255, 255, 0.45)",
    border: "rgba(0, 49, 138, 0.12)",
    sheen: "rgba(255, 255, 255, 0.9)",
    inset: "rgba(255, 255, 255, 0.6)",
  },
  dark: {
    bg: "rgba(24, 28, 42, 0.72)",
    bgSolid: "rgba(24, 28, 42, 0.94)",
    bgSubtle: "rgba(32, 37, 54, 0.5)",
    border: "rgba(147, 183, 251, 0.14)",
    sheen: "rgba(147, 183, 251, 0.22)",
    inset: "rgba(255, 255, 255, 0.04)",
  },
} as const;

/**
 * Aurora backdrop colours. Three radial blobs on a fixed layer behind the
 * content - never on `body`, which the theme test pins to pure white in light
 * mode, and which would also drag the blobs into the page's scroll context.
 */
export const AURORA = {
  light: {
    one: "rgba(26, 102, 244, 0.18)",
    two: "rgba(148, 80, 255, 0.14)",
    three: "rgba(0, 49, 138, 0.10)",
  },
  dark: {
    one: "rgba(26, 102, 244, 0.26)",
    two: "rgba(148, 80, 255, 0.20)",
    three: "rgba(0, 170, 255, 0.14)",
  },
} as const;

/** Brand glow, used as box-shadow on primary actions. Never as a background,
 *  so filled buttons keep the solid background-color the e2e suite asserts. */
export const GLOW = {
  light: {
    primary: "0 8px 24px -6px rgba(0, 49, 138, 0.45)",
    primaryHover: "0 12px 32px -6px rgba(0, 49, 138, 0.55)",
    focus: "rgba(0, 49, 138, 0.35)",
  },
  dark: {
    primary: "0 8px 24px -6px rgba(26, 102, 244, 0.5)",
    primaryHover: "0 12px 34px -6px rgba(26, 102, 244, 0.62)",
    focus: "rgba(93, 155, 255, 0.45)",
  },
} as const;

/**
 * Page surfaces behind the glass. Light mode keeps a white base so
 * `body` can stay rgb(255,255,255); the tint lives on the aurora layer.
 */
export const SURFACE = {
  light: { one: "#FFFFFF", two: "#F6F8FD", three: "#EDF2FB" },
  dark: { one: "#0C0F18", two: "#131722", three: "#1B2030" },
} as const;

/** Layered elevation. Two shadows each - an ambient spread and a tight
 *  contact shadow - rather than the long stacks the guidance warns against. */
export const ELEVATION = {
  light: {
    sm: "0 1px 2px rgba(10, 22, 48, 0.06), 0 1px 3px rgba(10, 22, 48, 0.04)",
    md: "0 4px 12px -2px rgba(10, 22, 48, 0.08), 0 2px 4px rgba(10, 22, 48, 0.04)",
    lg: "0 12px 32px -8px rgba(10, 22, 48, 0.14), 0 4px 8px rgba(10, 22, 48, 0.05)",
    xl: "0 24px 56px -16px rgba(10, 22, 48, 0.2), 0 8px 16px rgba(10, 22, 48, 0.06)",
  },
  dark: {
    sm: "0 1px 2px rgba(0, 0, 0, 0.4), 0 1px 3px rgba(0, 0, 0, 0.3)",
    md: "0 4px 12px -2px rgba(0, 0, 0, 0.5), 0 2px 4px rgba(0, 0, 0, 0.35)",
    lg: "0 12px 32px -8px rgba(0, 0, 0, 0.6), 0 4px 8px rgba(0, 0, 0, 0.4)",
    xl: "0 24px 56px -16px rgba(0, 0, 0, 0.7), 0 8px 16px rgba(0, 0, 0, 0.45)",
  },
} as const;

/** Gradients. Reserved for display text and the single hero CTA - a gradient
 *  on a default filled Button would change its background-color and break the
 *  colour contract the e2e suite enforces. */
export const GRADIENT = {
  brand: `linear-gradient(135deg, ${BRAND[6]} 0%, ${BRAND[4]} 50%, ${ACCENT[4]} 100%)`,
  brandDark: `linear-gradient(135deg, ${BRAND[3]} 0%, ${BRAND[2]} 45%, ${ACCENT[2]} 100%)`,
  sheen:
    "linear-gradient(180deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 60%)",
} as const;

/** Height of the floating header, shared by the header itself and the
 *  scroll-padding that keeps anchored content clear of it. */
export const HEADER_HEIGHT = 64;

/** Comfortable reading measure. The guidance puts it at 65-75 characters. */
export const PROSE_WIDTH = "68ch";

/** The minimum touch target. Mantine's `ActionIcon` defaults well below this,
 *  so the theme raises the default size and components honour this value. */
export const TOUCH_TARGET = 44;
