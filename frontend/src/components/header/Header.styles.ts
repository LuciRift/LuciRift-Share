import { createStyles } from "@mantine/emotion";
import { HEADER_HEIGHT, TOUCH_TARGET } from "../../styles/tokens";

export { HEADER_HEIGHT };

/**
 * The floating glass header.
 *
 * Mantine 7 removed `theme.fn` and `theme.colorScheme`, so breakpoints come
 * from the `u` argument. Colour-scheme branches are gone entirely now: every
 * scheme-dependent value is a custom property from cssVariables.ts, which is
 * what keeps light and dark from drifting.
 */
export const useStyles = createStyles((theme, _, u) => ({
  root: {
    position: "sticky",
    top: 0,
    zIndex: 200,
    height: HEADER_HEIGHT,
  },

  /**
   * The bar is transparent at the top of the page and gains its glass and
   * border once scrolled, so the header reads as part of the hero rather than
   * a chrome strip sitting on top of it.
   */
  bar: {
    height: "100%",
    transition:
      "background-color var(--lr-duration-medium) var(--lr-ease-standard), border-color var(--lr-duration-medium) var(--lr-ease-standard), backdrop-filter var(--lr-duration-medium) var(--lr-ease-standard)",
    borderBottom: "1px solid transparent",
  },

  barScrolled: {
    background: "var(--lr-glass-bg)",
    backdropFilter: "blur(var(--lr-blur))",
    WebkitBackdropFilter: "blur(var(--lr-blur))",
    borderBottomColor: "var(--lr-glass-border)",
  },

  inner: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    height: "100%",
    gap: theme.spacing.md,
  },

  brand: {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing.sm,
    borderRadius: theme.radius.md,
    // The 34px mark alone is under the touch minimum; the link box carries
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
    fontFamily: "var(--font-display), var(--font-body), sans-serif",
    fontWeight: 700,
    letterSpacing: "-0.02em",
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    transition: "color var(--lr-duration-fast) var(--lr-ease-standard)",

    [u.smallerThan("xs")]: {
      display: "none",
    },
  },

  links: {
    [u.smallerThan("sm")]: {
      display: "none",
    },
  },

  dropdown: {
    position: "absolute",
    top: HEADER_HEIGHT,
    left: 0,
    right: 0,
    zIndex: 0,
    borderTopRightRadius: 0,
    borderTopLeftRadius: 0,
    borderTop: "none !important",
    overflow: "hidden",
    background: "var(--lr-glass-bg-solid)",
    backdropFilter: "blur(var(--lr-blur-strong))",
    WebkitBackdropFilter: "blur(var(--lr-blur-strong))",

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
   */
  link: {
    // A 44px pill rather than a 33px one: these are the primary navigation
    // targets and they have a 64px bar to sit in, so the touch minimum costs
    // nothing here.
    display: "inline-flex",
    alignItems: "center",
    minHeight: TOUCH_TARGET,
    position: "relative",
    lineHeight: 1,
    padding: "0 16px",
    borderRadius: 999,
    textDecoration: "none",
    cursor: "pointer",
    userSelect: "none",
    color: "var(--mantine-color-text)",
    fontSize: theme.fontSizes.sm,
    fontWeight: 500,
    transition:
      "background-color var(--lr-duration-fast) var(--lr-ease-standard), color var(--lr-duration-fast) var(--lr-ease-standard)",

    "&:hover": {
      backgroundColor: "var(--lr-glass-bg-subtle)",
    },

    "&:active": {
      transform: "translateY(1px)",
    },

    [u.smallerThan("sm")]: {
      borderRadius: 0,
      padding: theme.spacing.md,
      width: "100%",
      textAlign: "left",
      "&:active": {
        transform: "none",
      },
    },
  },

  /** The active pill. A tinted background plus a short underline, so the
   *  current page is not signalled by colour alone. */
  linkActive: {
    "&, &:hover": {
      backgroundColor: `var(--mantine-color-${theme.primaryColor}-light)`,
      color: `var(--mantine-color-${theme.primaryColor}-light-color)`,
      fontWeight: 600,
    },

    "&::after": {
      content: "\"\"",
      position: "absolute",
      left: "50%",
      bottom: 3,
      transform: "translateX(-50%)",
      width: 16,
      height: 2,
      borderRadius: 999,
      background: "currentColor",

      [u.smallerThan("sm")]: {
        display: "none",
      },
    },
  },
}));
