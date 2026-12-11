import { Anchor, Box, Group, Text } from "@mantine/core";
import { createStyles } from "@mantine/emotion";
import useConfig from "../../hooks/config.hook";
import useTranslate from "../../hooks/useTranslate.hook";

const useStyles = createStyles((theme, _, u) => ({
  root: {
    position: "relative",
    zIndex: 1,
    marginTop: theme.spacing.xl,
    /* No glass here: a translucent bar across the full width would read as
       a second header. The hairline alone is enough to close the page. */
    borderTop: "1px solid var(--lr-glass-border)",
    /* Clears the home indicator on iOS rather than tucking the links under it. */
    paddingBottom: `calc(${theme.spacing.sm} + env(safe-area-inset-bottom, 0px))`,
    paddingTop: theme.spacing.sm,
  },

  inner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.sm,

    [u.smallerThan("xs")]: {
      flexDirection: "column",
      gap: 4,
    },
  },
}));

/**
 * Replaces a three-column SimpleGrid whose first column was an empty div used
 * purely to push the text to the centre, and which swapped to two columns via
 * a `useMediaQuery` round-trip. A flex row with `space-between` does the same
 * job in CSS, so it is correct on the first paint rather than after hydration.
 */
const Footer = () => {
  const t = useTranslate();
  const config = useConfig();

  const { classes } = useStyles();

  const hasImprint = !!(
    config.get("legal.imprintUrl") || config.get("legal.imprintText")
  );
  const hasPrivacy = !!(
    config.get("legal.privacyPolicyUrl") ||
    config.get("legal.privacyPolicyText")
  );
  const imprintUrl =
    (!config.get("legal.imprintText") && config.get("legal.imprintUrl")) ||
    "/imprint";
  const privacyUrl =
    (!config.get("legal.privacyPolicyText") &&
      config.get("legal.privacyPolicyUrl")) ||
    "/privacy";

  return (
    <Box component="footer" px="xl" className={classes.root}>
      <div className={classes.inner}>
        <Text size="xs" c="dimmed">
          Powered by{" "}
          <Anchor
            size="xs"
            href="https://github.com/LuciRift/LuciRift-Share"
            target="_blank"
            rel="noopener noreferrer"
          >
            LuciRift Fileshare
          </Anchor>
        </Text>

        {config.get("legal.enabled") && (hasImprint || hasPrivacy) && (
          <Group gap="xs">
            {hasImprint && (
              <Anchor size="xs" c="dimmed" href={imprintUrl}>
                {t("imprint.title")}
              </Anchor>
            )}
            {hasImprint && hasPrivacy && (
              <Text size="xs" c="dimmed" aria-hidden="true">
                &bull;
              </Text>
            )}
            {hasPrivacy && (
              <Anchor size="xs" c="dimmed" href={privacyUrl}>
                {t("privacy.title")}
              </Anchor>
            )}
          </Group>
        )}
      </div>
    </Box>
  );
};

export default Footer;
