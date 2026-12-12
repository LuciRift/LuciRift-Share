import { Box, Group, Stack, Text, Title } from "@mantine/core";
import { createStyles } from "@mantine/emotion";
import type { ReactNode } from "react";
import Eyebrow from "./Eyebrow";

const useStyles = createStyles((theme, _, u) => ({
  root: {
    marginBottom: theme.spacing.xl,
  },

  row: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: theme.spacing.md,

    [u.smallerThan("sm")]: {
      flexDirection: "column",
      alignItems: "stretch",
    },
  },

  actions: {
    flexShrink: 0,

    [u.smallerThan("sm")]: {
      width: "100%",
    },
  },
}));

/**
 * The standard page heading: title, optional description, optional actions.
 *
 * Replaces the ad-hoc `<Title order={3} mb={30}>` that each page spelled out
 * slightly differently, so spacing and type scale are now consistent.
 *
 * `order` defaults to 2 and renders an <h2>. The pages that previously used
 * `order={3}` kept their *text* but the heading level is what matters to the
 * e2e suite and to screen readers: `05-admin.spec.ts` looks up the first
 * heading inside `role="main"`, which this still is.
 */
const PageHeader = ({
  title,
  description,
  actions,
  order = 2,
  icon,
  eyebrow,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  order?: 1 | 2 | 3 | 4;
  icon?: ReactNode;
  /** The small label pill above the title. Decoration around a label, not a
   *  heading - it never enters the document outline. */
  eyebrow?: ReactNode;
}) => {
  const { classes } = useStyles();

  return (
    <Box className={classes.root}>
      <div className={classes.row}>
        <Box style={{ minWidth: 0 }}>
          {eyebrow && (
            <Box mb="sm">
              <Eyebrow>{eyebrow}</Eyebrow>
            </Box>
          )}
          <Group gap="sm" wrap="nowrap">
            {icon}
            <Title order={order}>{title}</Title>
          </Group>
          {description && (
            <Text c="dimmed" size="sm" mt={6} className="lr-prose">
              {description}
            </Text>
          )}
        </Box>

        {actions && (
          <Stack className={classes.actions} justify="center">
            {actions}
          </Stack>
        )}
      </div>
    </Box>
  );
};

export default PageHeader;
