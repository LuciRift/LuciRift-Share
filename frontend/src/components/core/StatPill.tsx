import { Group, Text } from "@mantine/core";
import { createStyles } from "@mantine/emotion";
import type { ReactNode } from "react";

const useStyles = createStyles((theme) => ({
  root: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "4px 10px",
    borderRadius: 999,
    background: "var(--lr-glass-bg-subtle)",
    border: "1px solid var(--lr-glass-border)",
    fontSize: theme.fontSizes.xs,
    lineHeight: 1.4,
    maxWidth: "100%",
    // Short metrics stay on one line because they are short, not because
    // they are forced to: a long value wraps inside the pill instead of
    // pushing the document wider than the viewport.
    whiteSpace: "normal",
    overflowWrap: "anywhere",
  },

  icon: {
    display: "flex",
    color: "var(--mantine-color-dimmed)",
  },
}));

/**
 * A small labelled metric - file count, total size, expiry, visitor count.
 *
 * Used on the share and upload headers, where the information used to be run
 * together into one dimmed sentence. Splitting it into pills makes each value
 * scannable, and `tabularNums` on the value keeps a row of them from jittering
 * as numbers change during an upload.
 */
const StatPill = ({
  icon,
  label,
  value,
}: {
  icon?: ReactNode;
  /** Visible only to assistive tech when a value alone would be ambiguous. */
  label?: string;
  value: ReactNode;
}) => {
  const { classes } = useStyles();

  return (
    <Group component="span" className={classes.root} gap={6}>
      {icon && (
        <span className={classes.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <Text component="span" size="xs" fw={600} className="lr-figure">
        {value}
      </Text>
      {label && (
        <Text component="span" size="xs" c="dimmed">
          {label}
        </Text>
      )}
    </Group>
  );
};

export default StatPill;
