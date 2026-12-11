import { Button, Container, Group, Stack, Text, Title } from "@mantine/core";
import { createStyles } from "@mantine/emotion";
import Link from "next/link";
import { TbArrowLeft } from "react-icons/tb";
import { FormattedMessage } from "react-intl";
import Meta from "../components/Meta";

const useStyles = createStyles((theme) => ({
  root: {
    paddingTop: 80,
    paddingBottom: 80,
  },

  /**
   * The numeral was `theme.colors.gray[2]` - a near-white that vanished
   * entirely against the dark surface, so in dark mode the page showed a
   * heading and a button above an empty gap. It is now a gradient clipped to
   * the text, with a flat colour underneath for browsers without
   * background-clip and as the value the gradient falls back to.
   */
  label: {
    textAlign: "center",
    fontFamily: "var(--font-display), var(--font-body), sans-serif",
    fontWeight: 800,
    fontSize: "clamp(7rem, 26vw, 14rem)",
    lineHeight: 1,
    letterSpacing: "-0.04em",
    marginBottom: theme.spacing.md,
    color: `var(--mantine-color-${theme.primaryColor}-filled)`,
    backgroundImage: "var(--lr-gradient-brand)",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    WebkitTextFillColor: "transparent",
    userSelect: "none",
  },
}));

const ErrorNotFound = () => {
  const { classes } = useStyles();

  return (
    <>
      <Meta title="Not found" />
      <Container className={classes.root}>
        <Stack align="center" gap="xs" className="lr-rise">
          {/* Decorative: the heading below states the error in words. */}
          <div className={classes.label} aria-hidden="true">
            404
          </div>

          <Title ta="center" order={2}>
            <FormattedMessage id="404.description" />
          </Title>

          <Text c="dimmed" ta="center" size="sm" maw={380}>
            <FormattedMessage id="404.hint" />
          </Text>

          <Group justify="center" mt="xl">
            <Button
              component={Link}
              href="/"
              size="md"
              leftSection={<TbArrowLeft size={17} />}
            >
              <FormattedMessage id="404.button.home" />
            </Button>
          </Group>
        </Stack>
      </Container>
    </>
  );
};

export default ErrorNotFound;
