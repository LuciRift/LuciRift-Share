import { rgba } from "@mantine/core";
import { createStyles } from "@mantine/emotion";

export const HEADER_HEIGHT = 60;

/**
 * Mantine 7 removed `theme.fn` and `theme.colorScheme`: breakpoint helpers come
 * from the third `u` argument, colour-scheme branches become the `u.dark`
 * selector - the scheme is a data attribute on the document now rather than a
 * value known while styles are built - and `theme.fn.rgba` is a plain import.
 */
export const useStyles = createStyles((theme, _, u) => ({
  root: {
    position: "relative",
    zIndex: 1,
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

    [u.largerThan("sm")]: {
      display: "none",
    },
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    height: "100%",
  },

  links: {
    [u.smallerThan("sm")]: {
      display: "none",
    },
  },

  withIcon: {
    display: "flex",
    alignItems: "center",
    gap: "0.3rem",
  },

  link: {
    display: "block",
    lineHeight: 1,
    padding: "8px 12px",
    borderRadius: theme.radius.sm,
    textDecoration: "none",
    cursor: "pointer",
    userSelect: "none",
    color: theme.colors.gray[7],
    fontSize: theme.fontSizes.sm,
    fontWeight: 500,

    "&:hover": {
      backgroundColor: theme.colors.gray[0],
    },

    "&:active": {
      transform: "translateY(1px)",
    },

    [u.dark]: {
      color: theme.colors.dark[0],

      "&:hover": {
        backgroundColor: theme.colors.dark[6],
      },
    },

    [u.smallerThan("sm")]: {
      borderRadius: 0,
      padding: theme.spacing.md,
      "&:active": {
        transform: "none",
      },
    },
  },

  linkActive: {
    "&, &:hover": {
      backgroundColor: theme.colors[theme.primaryColor][0],
      color: theme.colors[theme.primaryColor][7],

      [u.dark]: {
        backgroundColor: rgba(theme.colors[theme.primaryColor][9], 0.25),
        color: theme.colors[theme.primaryColor][3],
      },
    },
  },
}));
