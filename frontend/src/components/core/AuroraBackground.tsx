import { createStyles } from "@mantine/emotion";

/**
 * The fixed aurora backdrop.
 *
 * Three large radial-gradient blobs drifting behind the content. Pure CSS - no
 * canvas, no JS, no animation frame - so it costs one composited layer and
 * nothing on the main thread.
 *
 * Two deliberate constraints:
 *
 *   1. It is its own fixed layer at z-index 0, not a background on `body`.
 *      That keeps it out of the page's scroll and stacking context, and it
 *      leaves body's computed background-color at the plain scheme surface,
 *      which e2e/04-theme.spec.ts pins to rgb(255, 255, 255) in light mode.
 *   2. `aria-hidden` plus `pointer-events: none` - it is decoration, so it
 *      stays out of the accessibility tree and never swallows a click.
 *
 * The drift stops under `prefers-reduced-motion`; the blobs themselves remain,
 * so the page looks the same, just still.
 */
const useStyles = createStyles(() => ({
  root: {
    position: "fixed",
    inset: 0,
    zIndex: 0,
    overflow: "hidden",
    pointerEvents: "none",
    /* Isolated so the blobs cannot blend into page content. */
    isolation: "isolate",
  },

  blob: {
    position: "absolute",
    borderRadius: "50%",
    /* The blur is what turns three circles into a single soft field. */
    filter: "blur(80px)",
    willChange: "transform",

    "@media (prefers-reduced-motion: reduce)": {
      animation: "none",
    },
  },

  one: {
    width: "45vw",
    height: "45vw",
    minWidth: 320,
    minHeight: 320,
    top: "-12vw",
    left: "-8vw",
    background:
      "radial-gradient(circle at 50% 50%, var(--lr-aurora-1), transparent 70%)",
    animation: "lr-drift 26s var(--lr-ease-standard) infinite",
  },

  two: {
    width: "40vw",
    height: "40vw",
    minWidth: 280,
    minHeight: 280,
    top: "-6vw",
    right: "-10vw",
    background:
      "radial-gradient(circle at 50% 50%, var(--lr-aurora-2), transparent 70%)",
    /* Offset delay so the two never pulse in unison. */
    animation: "lr-drift 32s var(--lr-ease-standard) -8s infinite reverse",
  },

  three: {
    width: "50vw",
    height: "35vw",
    minWidth: 320,
    minHeight: 240,
    top: "38vh",
    left: "22vw",
    background:
      "radial-gradient(ellipse at 50% 50%, var(--lr-aurora-3), transparent 72%)",
    animation: "lr-drift 38s var(--lr-ease-standard) -16s infinite",
  },
}));

const AuroraBackground = () => {
  const { classes, cx } = useStyles();

  return (
    <div className={classes.root} aria-hidden="true">
      <div className={cx(classes.blob, classes.one)} />
      <div className={cx(classes.blob, classes.two)} />
      <div className={cx(classes.blob, classes.three)} />
    </div>
  );
};

export default AuroraBackground;
