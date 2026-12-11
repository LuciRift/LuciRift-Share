import { createStyles } from "@mantine/emotion";

/**
 * The fixed page backdrop, matching lucirift.com.
 *
 * Three stacked layers, all pure CSS - no canvas, no JS, no animation frame -
 * so the whole thing costs one composited layer and nothing on the main
 * thread:
 *
 *   1. the page tint;
 *   2. a soft overhead wash plus two faint corner lights, which is what keeps
 *      a near-black page from reading as a flat void;
 *   3. a 56px hairline grid, masked to a radial falloff so it fades out well
 *      before it reaches body text.
 *
 * Two deliberate constraints:
 *
 *   - It is its own fixed layer, not a background on `body`. That keeps it out
 *     of the page's scroll and stacking context, and it leaves body's computed
 *     background-color at the plain scheme surface, which
 *     e2e/04-theme.spec.ts pins to rgb(255, 255, 255) in light mode.
 *   - `aria-hidden` plus `pointer-events: none` - it is decoration, so it
 *     stays out of the accessibility tree and never swallows a click.
 *
 * Nothing here animates, so there is no reduced-motion branch to make.
 */
const useStyles = createStyles(() => ({
  root: {
    position: "fixed",
    inset: 0,
    zIndex: 0,
    overflow: "hidden",
    pointerEvents: "none",
    background: "var(--lr-page)",
  },

  wash: {
    position: "absolute",
    inset: 0,
    backgroundImage: "var(--lr-backdrop)",
  },

  grid: {
    position: "absolute",
    inset: 0,
    backgroundImage: [
      "linear-gradient(to right, var(--lr-grid-line) 1px, transparent 1px)",
      "linear-gradient(to bottom, var(--lr-grid-line) 1px, transparent 1px)",
    ].join(", "),
    backgroundSize: "var(--lr-grid-size) var(--lr-grid-size)",
    /* Both spellings: Safari still needs the prefix for mask-image. */
    WebkitMaskImage: "var(--lr-grid-mask)",
    maskImage: "var(--lr-grid-mask)",
  },
}));

const PageBackdrop = () => {
  const { classes } = useStyles();

  return (
    <div className={classes.root} aria-hidden="true">
      <div className={classes.wash} />
      <div className={classes.grid} />
    </div>
  );
};

export default PageBackdrop;
