import {
  Button,
  Group,
  SimpleGrid,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { createStyles } from "@mantine/emotion";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useMemo } from "react";
import { TbArrowRight, TbBrandGithub, TbInfinity, TbServerBolt, TbShieldLock } from "react-icons/tb";
import { FormattedMessage } from "react-intl";
import Logo from "../components/Logo";
import Meta from "../components/Meta";
import GlassCard from "../components/core/GlassCard";
import useUser from "../hooks/user.hook";
import useConfig from "../hooks/config.hook";
import useTranslate from "../hooks/useTranslate.hook";

const useStyles = createStyles((theme, _, u) => ({
  hero: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: `calc(${theme.spacing.xl} * 2)`,
    paddingTop: `calc(${theme.spacing.xl} * 2)`,
    paddingBottom: `calc(${theme.spacing.xl} * 2)`,

    [u.smallerThan("md")]: {
      flexDirection: "column-reverse",
      gap: theme.spacing.xl,
      paddingTop: theme.spacing.xl,
      textAlign: "center",
    },
  },

  content: {
    maxWidth: 520,

    [u.smallerThan("md")]: {
      maxWidth: "100%",
    },
  },

  title: {
    fontSize: "clamp(2.25rem, 6vw, 3.5rem)",
    lineHeight: 1.08,
    fontWeight: 800,
    letterSpacing: "-0.03em",
  },

  /**
   * The gradient headline. `background-clip: text` needs a transparent fill,
   * and the fallback `color` underneath covers browsers that do not support
   * it - without it the words would disappear entirely rather than degrade.
   */
  highlight: {
    color: `var(--mantine-color-${theme.primaryColor}-filled)`,
    backgroundImage: "var(--lr-gradient-brand)",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },

  logoFrame: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 220,
    height: 220,
    flexShrink: 0,
    borderRadius: "28%",

    [u.smallerThan("md")]: {
      width: 136,
      height: 136,
    },
  },

  feature: {
    padding: theme.spacing.lg,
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
        <div className={classes.content}>
          <Title className={classes.title}>
            <FormattedMessage
              id="home.title"
              values={{
                h: (chunks) => (
                  <span className={classes.highlight}>{chunks}</span>
                ),
              }}
            />
          </Title>

          <Text c="dimmed" mt="lg" size="lg" className="lr-prose">
            <FormattedMessage id="home.description" />
          </Text>

          <Group mt="xl" justify="inherit">
            <Button
              component={Link}
              href={getButtonHref()}
              radius="xl"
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
              radius="xl"
              size="lg"
              leftSection={<TbBrandGithub size={18} />}
            >
              <FormattedMessage id="home.button.source" />
            </Button>
          </Group>
        </div>

        <GlassCard className={classes.logoFrame} radius="xl">
          <Logo width={132} height={132} glow />
        </GlassCard>
      </div>

      {/*
        The three selling points were a bullet list with a tick beside each.
        As cards they carry the same copy but read as product features rather
        than a changelog, and each gets its own icon instead of three
        identical ticks.
      */}
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg" pb="xl">
        {FEATURES.map(({ key, icon: Icon }) => (
          <GlassCard key={key} className={classes.feature} radius="lg">
            <ThemeIcon size={42} radius="md" variant="light" aria-hidden="true">
              <Icon size={22} />
            </ThemeIcon>

            <Text fw={700} mt="md" size="md">
              {t(`home.bullet.${key}.name`)}
            </Text>

            <Text c="dimmed" size="sm" mt={6}>
              {t(`home.bullet.${key}.description`)}
            </Text>
          </GlassCard>
        ))}
      </SimpleGrid>
    </>
  );
}
