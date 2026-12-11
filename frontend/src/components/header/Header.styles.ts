import { createStyles } from "@mantine/emotion";
import { HEADER_HEIGHT, TOUCH_TARGET } from "../../styles/tokens";

export { HEADER_HEIGHT };

/**
 * The floating header pill, matching lucirift.com.
 *
 * The bar is a detached rounded pill inset from the window edges rather than
 * a full-bleed strip glued to the top - that single shape is most of what
 * makes the site recognisable, and it is why the page beneath reads as
 * floating rather than as content under a toolbar.
 *
 * Mantine 7 removed `theme.fn` and `theme.colorScheme`, so breakpoints come
 * from the `u` argument. Colour-scheme branches are gone entirely: every
 * scheme-dependent value is a custom property from cssVariables.ts, which is
 * what keeps light and dark from drifting.
 */
export const useStyles = createStyles((theme, _, u) => ({
  root: {
    position: "sticky",
    top: 0,
    zIndex: 200,
    paddingTop: 12,
    paddingBottom: 8,
  },

  /**
   * The glass is always on, not scroll-triggered. A bar that fades its own
   * background in and out draws attention to itself while you read; the
   * site's does not move, and the pill shape already separates it from the
   * page without needing a border to appear.
   */
  bar: {
    position: "relative",
    height: HEADER_HEIGHT,
    borderRadius: "var(--lr-radius-pill)",
    background: "var(--lr-glass-bg)",
    backdropFilter: "var(--lr-glass-filter)",
    WebkitBackdropFilter: "var(--lr-glass-filter)",
    border: "1px solid var(--lr-glass-border)",
    boxShadow: "var(--lr-glass-shadow)",
    transition:
      "border-color var(--lr-duration-medium) var(--lr-ease-standard), box-shadow var(--lr-duration-medium) var(--lr-ease-standard)",

    [u.smallerThan("sm")]: {
      borderRadius: "var(--lr-radius-card)",
    },
  },

  /** Deepens once the page has scrolled under it, so the bar separates from
   *  busy content without changing shape or colour. */
  barScrolled: {
    borderColor: "var(--lr-glass-border-strong)",
    boxShadow: "var(--lr-glass-shadow-hover)",
  },

  /**
   * A cool wash across the pill - brighter at both ends, clear through the
   * middle. It is what stops a long bar of flat glass from looking grey, and
   * it is the only place in the app that uses a gradient.
   */
  sheen: {
    position: "absolute",
    inset: 0,
    borderRadius: "inherit",
    pointerEvents: "none",
    backgroundImage:
      "linear-gradient(to right, rgba(56, 189, 248, 0.08) 0%, rgba(0, 0, 0, 0) 50%, rgba(103, 232, 249, 0.08) 100%)",
  },

  inner: {
    position: "relative",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    height: "100%",
    gap: theme.spacing.md,
    paddingInline: theme.spacing.md,
  },

  brand: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    borderRadius: "var(--lr-radius-pill)",
    paddingInlineEnd: theme.spacing.xs,
    // The 32px mark alone is under the touch minimum; the link box carries
    // the target, so the mark keeps its size. The width matters below `xs`,
    // where the app name is hidden and the mark is all that is left.
    minHeight: TOUCH_TARGET,
    minWidth: TOUCH_TARGET,
    justifyContent: "flex-start",

    "&:hover .lr-brand-name": {
      color: `var(--mantine-color-${theme.primaryColor}-filled)`,
    },
  },

  brandName: {
    fontWeight: 600,
    fontSize: theme.fontSizes.md,
    letterSpacing: "-0.025em",
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    transition: "color var(--lr-duration-instant) var(--lr-ease-standard)",

    [u.smallerThan("xs")]: {
      display: "none",
    },
  },

  links: {
    [u.smallerThan("sm")]: {
      display: "none",
    },
  },

  /** The mobile sheet, detached below the pill and sharing its radius. */
  dropdown: {
    position: "absolute",
    top: "calc(100% + 8px)",
    left: 0,
    right: 0,
    zIndex: 0,
    padding: 8,
    borderRadius: "var(--lr-radius-card)",
    overflow: "hidden",
    background: "var(--lr-glass-bg-solid)",
    backdropFilter: "var(--lr-glass-filter)",
    WebkitBackdropFilter: "var(--lr-glass-filter)",
    border: "1px solid var(--lr-glass-border)",
    boxShadow: "var(--lr-glass-shadow-hover)",

    [u.largerThan("sm")]: {
      display: "none",
    },
  },

  withIcon: {
    display: "flex",
    alignItems: "center",
    gap: "0.4rem",
  },

  /**
   * Nav items are `UnstyledButton`/`Link`, never a bare `div`: the account and
   * shares menus previously used a plain `Box` as their `Menu.Target`, which
   * gave them no button role and no focus, so neither menu could be opened
   * from the keyboard at all.
   *
   * At rest they are muted, not full-strength: on the site only the current
   * page is at full contrast, which is what lets the active pill read without
   * a second indicator.
   */
  link: {
    display: "inline-flex",
    alignItems: "center",
    // A 44px pill rather than a 36px one: these are the primary navigation
    // targets and they have a 64px bar to sit in, so the touch minimum costs
    // nothing here.
    minHeight: TOUCH_TARGET,
    position: "relative",
    lineHeight: 1,
    padding: "0 14px",
    borderRadius: "var(--lr-radius-pill)",
    textDecoration: "none",
    cursor: "pointer",
    userSelect: "none",
    color: "var(--mantine-color-dimmed)",
    fontSize: theme.fontSizes.sm,
    fontWeight: 500,
    transition:
      "background-color var(--lr-duration-instant) var(--lr-ease-standard), color var(--lr-duration-instant) var(--lr-ease-standard)",

    "&:hover": {
      color: "var(--mantine-color-text)",
      backgroundColor: "var(--lr-hover)",
    },

    [u.smallerThan("sm")]: {
      borderRadius: "var(--lr-radius-control)",
      padding: `0 ${theme.spacing.md}`,
      width: "100%",
      textAlign: "left",
    },
  },

  /**
   * The active pill: a neutral wash plus full-strength text, as on the site.
   * The page is signalled by the filled shape and by `aria-current`, not by
   * hue alone, so it survives both a greyscale print and a screen reader.
   */
  linkActive: {
    "&, &:hover": {
      backgroundColor: "var(--lr-active)",
      color: "var(--mantine-color-text)",
    },
  },
}));
