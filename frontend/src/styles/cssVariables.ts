import type { CSSVariablesResolver } from "@mantine/core";
import {
  ACTION,
  BACKDROP,
  CONTAINER_WIDTH,
  DURATION,
  EASING,
  GLASS,
  GRID,
  HEADER_HEIGHT,
  INK,
  PAGE,
  PROSE_WIDTH,
  RADIUS,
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
    "--lr-glass-filter": GLASS.filter,
    "--lr-action-sheen": ACTION.sheen,

    "--lr-radius-pill": RADIUS.pill,
    "--lr-radius-card": RADIUS.card,
    "--lr-radius-panel": RADIUS.panel,
    "--lr-radius-control": RADIUS.control,
    "--lr-radius-chip": RADIUS.chip,

    "--lr-duration-instant": `${DURATION.instant}ms`,
    "--lr-duration-fast": `${DURATION.fast}ms`,
    "--lr-duration-medium": `${DURATION.medium}ms`,
    "--lr-duration-slow": `${DURATION.slow}ms`,

    "--lr-ease-out": EASING.out,
    "--lr-ease-in": EASING.in,
    "--lr-ease-standard": EASING.standard,
    "--lr-ease-spring": EASING.spring,

    "--lr-header-height": `${HEADER_HEIGHT}px`,
    "--lr-container-width": CONTAINER_WIDTH,
    "--lr-prose-width": PROSE_WIDTH,
    "--lr-touch-target": `${TOUCH_TARGET}px`,
    "--lr-grid-size": GRID.size,
    "--lr-grid-mask": GRID.mask,
  },

  light: {
    "--lr-page": PAGE.light,
    "--lr-fg": INK.light.fg,
    "--lr-fg-muted": INK.light.muted,

    "--lr-glass-bg": GLASS.light.bg,
    "--lr-glass-bg-solid": GLASS.light.bgSolid,
    "--lr-glass-bg-subtle": GLASS.light.bgSubtle,
    "--lr-glass-border": GLASS.light.border,
    "--lr-glass-border-strong": GLASS.light.borderStrong,
    "--lr-glass-shadow": GLASS.light.shadow,
    "--lr-glass-shadow-hover": GLASS.light.shadowHover,
    "--lr-hover": GLASS.light.hover,
    "--lr-active": GLASS.light.active,

    "--lr-backdrop": BACKDROP.light,
    "--lr-grid-line": GRID.light,

    "--lr-action-shadow": ACTION.light.shadow,
    "--lr-action-shadow-hover": ACTION.light.shadowHover,
    "--lr-focus-ring": ACTION.light.focus,
  },

  dark: {
    "--lr-page": PAGE.dark,
    "--lr-fg": INK.dark.fg,
    "--lr-fg-muted": INK.dark.muted,

    "--lr-glass-bg": GLASS.dark.bg,
    "--lr-glass-bg-solid": GLASS.dark.bgSolid,
    "--lr-glass-bg-subtle": GLASS.dark.bgSubtle,
    "--lr-glass-border": GLASS.dark.border,
    "--lr-glass-border-strong": GLASS.dark.borderStrong,
    "--lr-glass-shadow": GLASS.dark.shadow,
    "--lr-glass-shadow-hover": GLASS.dark.shadowHover,
    "--lr-hover": GLASS.dark.hover,
    "--lr-active": GLASS.dark.active,

    "--lr-backdrop": BACKDROP.dark,
    "--lr-grid-line": GRID.dark,

    "--lr-action-shadow": ACTION.dark.shadow,
    "--lr-action-shadow-hover": ACTION.dark.shadowHover,
    "--lr-focus-ring": ACTION.dark.focus,
  },
});

export default resolver;
