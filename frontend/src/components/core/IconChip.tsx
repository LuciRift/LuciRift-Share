import { createStyles } from "@mantine/emotion";
import type { IconType } from "react-icons";

const useStyles = createStyles((theme) => ({
  /**
   * The rounded-square icon tile that heads a card on lucirift.com. It is a
   * tinted chip rather than a filled circle: at card scale a solid brand
   * circle pulls the eye away from the card's own title.
   */
  chip: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 40,
    flexShrink: 0,
    borderRadius: "var(--lr-radius-chip)",
    color: `var(--mantine-color-${theme.primaryColor}-light-color)`,
    background: `var(--mantine-color-${theme.primaryColor}-light)`,
    border: "1px solid var(--lr-glass-border)",
  },
}));

/**
 * Decoration beside a title that already says what the card is, so it is
 * hidden from assistive technology rather than given a label that would be
 * read out twice.
 */
const IconChip = ({
  icon: Icon,
  size = 20,
}: {
  icon: IconType;
  size?: number;
}) => {
  const { classes } = useStyles();

  return (
    <span className={classes.chip} aria-hidden="true">
      <Icon size={size} />
    </span>
  );
};

export default IconChip;
