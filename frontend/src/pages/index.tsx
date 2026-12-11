import { Button, Group, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { createStyles } from "@mantine/emotion";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useMemo } from "react";
import {
  TbArrowRight,
  TbBrandGithub,
  TbInfinity,
  TbServerBolt,
  TbShieldLock,
} from "react-icons/tb";
import { FormattedMessage } from "react-intl";
import Logo from "../components/Logo";
import Meta from "../components/Meta";
import Eyebrow from "../components/core/Eyebrow";
import GlassCard from "../components/core/GlassCard";
import IconChip from "../components/core/IconChip";
import useUser from "../hooks/user.hook";
import useConfig from "../hooks/config.hook";
import useTranslate from "../hooks/useTranslate.hook";

const useStyles = createStyles((theme, _, u) => ({
  /**
   * Centred, as on lucirift.com. The previous split hero put the logo in a
   * column beside the copy, which left the headline measuring half the page
   * and reading as a marketing sidebar rather than a front door.
   */
  hero: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    paddingTop: `calc(${theme.spacing.xl} * 2.5)`,
    paddingBottom: `calc(${theme.spacing.xl} * 2.5)`,

    [u.smallerThan("sm")]: {
      paddingTop: theme.spacing.xl,
      paddingBottom: theme.spacing.xl,
    },
  },

  logoFrame: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 88,
    height: 88,
    flexShrink: 0,
    marginBottom: theme.spacing.xl,
  },

  /**
   * Weight 600 and -0.025em, matching the site. The old headline was 800 at
   * -0.03em with a gradient clipped into the text; heavy and iridescent at
   * once is what made it read as a template rather than a product.
   */
  title: {
    fontSize: "clamp(2.25rem, 6vw, 4.5rem)",
    lineHeight: 1.05,
    fontWeight: 600,
    letterSpacing: "-0.025em",
    maxWidth: "20ch",
  },

  lead: {
    maxWidth: "46ch",
    lineHeight: 1.65,
  },

  actions: {
    [u.smallerThan("xs")]: {
      width: "100%",
      flexDirection: "column",

      "& > *": { width: "100%" },
    },
  },

  section: {
    paddingBottom: `calc(${theme.spacing.xl} * 2)`,
  },

  sectionHead: {
    textAlign: "center",
    marginBottom: `calc(${theme.spacing.xl} * 1.5)`,
  },

  feature: {
    padding: `calc(${theme.spacing.lg} * 1.1)`,
    textAlign: "left",
  },
}));

const FEATURES = [
  { key: "a", icon: TbServerBolt },
  { key: "b", icon: TbShieldLock },
  { key: "c", icon: TbInfinity },
] as const;

export default function Home() {
  const { classes } = useStyles();
  const { refreshUser } = useUser();
  const router = useRouter();
  const config = useConfig();
  const t = useTranslate();

  // config.get throws when a variable is missing, which is the only reason
  // this is not read inline. Registration is assumed to be open in that case,
  // as it was before.
  const signupEnabled = useMemo(() => {
    try {
      return config.get("share.allowRegistration") !== false;
    } catch {
      return true;
    }
  }, [config]);

  // If user is already authenticated, redirect to the upload page
  useEffect(() => {
    refreshUser().then((user) => {
      if (user) {
        router.replace("/upload");
      }
    });
  }, []);

  const getButtonHref = () => {
    return signupEnabled ? "/auth/signUp" : "/auth/signIn";
  };

  return (
    <>
      <Meta title="Home" />

      <div className={classes.hero}>
        <GlassCard className={`${classes.logoFrame} lr-pop`} radius="xl">
          <Logo width={52} height={52} />
        </GlassCard>

        <Stack align="center" gap="lg" className="lr-rise">
          <Title className={classes.title}>
            {/*
              `h` used to wrap its chunk in a gradient-clipped span. The
              anchor colour keeps the emphasis the translators wrote the
              markup for, and it is already the per-scheme accent text
              colour - #00318A on light, the lighter #7D97C6 on dark, which
              measures 6.7:1 where the brand itself would be 3.8:1.
            */}
            <FormattedMessage
              id="home.title"
              values={{
                h: (chunks) => (
                  <Text span inherit c="var(--mantine-color-anchor)">
                    {chunks}
                  </Text>
                ),
              }}
            />
          </Title>

          <Text c="dimmed" size="lg" className={classes.lead}>
            <FormattedMessage id="home.description" />
          </Text>

          <Group mt="md" justify="center" className={classes.actions}>
            <Button
              component={Link}
              href={getButtonHref()}
              size="lg"
              rightSection={<TbArrowRight size={18} />}
            >
              <FormattedMessage id="home.button.start" />
            </Button>

            <Button
              component={Link}
              href="https://github.com/LuciRift/LuciRift-Share"
              target="_blank"
              rel="noopener noreferrer"
              variant="default"
              size="lg"
              leftSection={<TbBrandGithub size={18} />}
            >
              <FormattedMessage id="home.button.source" />
            </Button>
          </Group>
        </Stack>
      </div>

      {/*
        The three selling points were a bullet list with a tick beside each.
        As cards they carry the same copy but read as product features rather
        than a changelog, and each gets its own icon instead of three
        identical ticks.
      */}
      <section className={classes.section}>
        <div className={classes.sectionHead}>
          <Eyebrow>{t("home.section.features")}</Eyebrow>
        </div>

        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg">
          {FEATURES.map(({ key, icon: Icon }) => (
            <GlassCard key={key} className={classes.feature} interactive>
              <IconChip icon={Icon} />

              <Text
                fw={600}
                mt="md"
                size="md"
                style={{ letterSpacing: "-0.025em" }}
              >
                {t(`home.bullet.${key}.name`)}
              </Text>

              <Text c="dimmed" size="sm" mt={6} lh={1.6}>
                {t(`home.bullet.${key}.description`)}
              </Text>
            </GlassCard>
          ))}
        </SimpleGrid>
      </section>
    </>
  );
}
