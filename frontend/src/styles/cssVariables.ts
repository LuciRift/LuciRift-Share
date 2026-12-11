import type { CSSVariablesResolver } from "@mantine/core";
import {
  AURORA,
  DURATION,
  EASING,
  ELEVATION,
  GLASS,
  GLOW,
  GRADIENT,
  HEADER_HEIGHT,
  PROSE_WIDTH,
  SURFACE,
  TOUCH_TARGET,
} from "./tokens";

/**
 * Publishes the design tokens as CSS custom properties.
 *
 * The `light` and `dark` groups are resolved by Mantine's own stylesheet
 * against the colour scheme attribute on the document, so a component can
 * write `var(--lr-glass-bg)` once instead of carrying a `u.dark` branch. That
 * branching is what let the two schemes drift apart before.
 *
 * Scheme-independent values go in `variables` so they are declared once.
 */
const resolver: CSSVariablesResolver = () => ({
  variables: {
    "--lr-blur": GLASS.blur,
    "--lr-blur-strong": GLASS.blurStrong,

    "--lr-duration-instant": `${DURATION.instant}ms`,
    "--lr-duration-fast": `${DURATION.fast}ms`,
    "--lr-duration-medium": `${DURATION.medium}ms`,
    "--lr-duration-slow": `${DURATION.slow}ms`,

    "--lr-ease-out": EASING.out,
    "--lr-ease-in": EASING.in,
    "--lr-ease-standard": EASING.standard,
    "--lr-ease-spring": EASING.spring,

    "--lr-header-height": `${HEADER_HEIGHT}px`,
    "--lr-prose-width": PROSE_WIDTH,
    "--lr-touch-target": `${TOUCH_TARGET}px`,

    "--lr-gradient-sheen": GRADIENT.sheen,
  },

  light: {
    "--lr-glass-bg": GLASS.light.bg,
    "--lr-glass-bg-solid": GLASS.light.bgSolid,
    "--lr-glass-bg-subtle": GLASS.light.bgSubtle,
    "--lr-glass-border": GLASS.light.border,
    "--lr-glass-sheen": GLASS.light.sheen,
    "--lr-glass-inset": GLASS.light.inset,

    "--lr-aurora-1": AURORA.light.one,
    "--lr-aurora-2": AURORA.light.two,
    "--lr-aurora-3": AURORA.light.three,

    "--lr-glow-primary": GLOW.light.primary,
    "--lr-glow-primary-hover": GLOW.light.primaryHover,
    "--lr-focus-ring": GLOW.light.focus,

    "--lr-surface-1": SURFACE.light.one,
    "--lr-surface-2": SURFACE.light.two,
    "--lr-surface-3": SURFACE.light.three,

    "--lr-elevation-sm": ELEVATION.light.sm,
    "--lr-elevation-md": ELEVATION.light.md,
    "--lr-elevation-lg": ELEVATION.light.lg,
    "--lr-elevation-xl": ELEVATION.light.xl,

    "--lr-gradient-brand": GRADIENT.brand,

    // Mantine's stock dimmed grey is 3.3:1 on white, under the 4.5:1 body-text
    // minimum. Translucent surfaces make that worse, so secondary copy and
    // input placeholders are darkened to clear the threshold on glass too.
    "--mantine-color-dimmed": "#5f6672",
    "--mantine-color-placeholder": "#5f6672",
  },

  dark: {
    "--lr-glass-bg": GLASS.dark.bg,
    "--lr-glass-bg-solid": GLASS.dark.bgSolid,
    "--lr-glass-bg-subtle": GLASS.dark.bgSubtle,
    "--lr-glass-border": GLASS.dark.border,
    "--lr-glass-sheen": GLASS.dark.sheen,
    "--lr-glass-inset": GLASS.dark.inset,

    "--lr-aurora-1": AURORA.dark.one,
    "--lr-aurora-2": AURORA.dark.two,
    "--lr-aurora-3": AURORA.dark.three,

    "--lr-glow-primary": GLOW.dark.primary,
    "--lr-glow-primary-hover": GLOW.dark.primaryHover,
    "--lr-focus-ring": GLOW.dark.focus,

    "--lr-surface-1": SURFACE.dark.one,
    "--lr-surface-2": SURFACE.dark.two,
    "--lr-surface-3": SURFACE.dark.three,

    "--lr-elevation-sm": ELEVATION.dark.sm,
    "--lr-elevation-md": ELEVATION.dark.md,
    "--lr-elevation-lg": ELEVATION.dark.lg,
    "--lr-elevation-xl": ELEVATION.dark.xl,

    "--lr-gradient-brand": GRADIENT.brandDark,

    // Same reasoning in reverse: lifted off gray.5 so dimmed copy stays
    // legible once a glass panel raises the surface behind it.
    "--mantine-color-dimmed": "#aeb6c2",
    "--mantine-color-placeholder": "#aeb6c2",
  },
});

export default resolver;
