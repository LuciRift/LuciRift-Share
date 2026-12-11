import { Center, SimpleGrid, Text, ThemeIcon } from "@mantine/core";
import { createStyles } from "@mantine/emotion";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  TbChevronRight,
  TbLink,
  TbRefresh,
  TbSettings,
  TbUsers,
} from "react-icons/tb";
import { FormattedMessage } from "react-intl";
import Meta from "../../components/Meta";
import GlassCard from "../../components/core/GlassCard";
import PageHeader from "../../components/core/PageHeader";
import useTranslate from "../../hooks/useTranslate.hook";
import configService from "../../services/config.service";

const useStyles = createStyles((theme) => ({
  /**
   * Replaces a nested `Paper` grid whose hover applied
   * `boxShadow: theme.shadows.sm !important` plus a `scale(1.01)` - the
   * !important was there to beat Mantine's own Paper shadow, and the scale
   * blurred the text while it ran. The lift comes from the shared `.lr-lift`
   * rule instead, which translates rather than scales.
   */
  tile: {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing.md,
    padding: theme.spacing.lg,
    minHeight: 96,
  },

  chevron: {
    marginLeft: "auto",
    color: "var(--mantine-color-dimmed)",
    flexShrink: 0,
  },
}));

const Admin = () => {
  const { classes } = useStyles();
  const t = useTranslate();

  const [managementOptions, setManagementOptions] = useState([
    {
      title: t("admin.button.users"),
      description: t("admin.button.users.description"),
      icon: TbUsers,
      route: "/admin/users",
      color: undefined as string | undefined,
    },
    {
      title: t("admin.button.shares"),
      description: t("admin.button.shares.description"),
      icon: TbLink,
      route: "/admin/shares",
      color: undefined,
    },
    {
      title: t("admin.button.config"),
      description: t("admin.button.config.description"),
      icon: TbSettings,
      route: "/admin/config/general",
      color: undefined,
    },
  ]);

  useEffect(() => {
    configService
      .isNewReleaseAvailable()
      .then((isNewReleaseAvailable) => {
        if (isNewReleaseAvailable) {
          setManagementOptions((options) => [
            ...options,
            {
              title: t("admin.button.update"),
              description: t("admin.button.update.description"),
              icon: TbRefresh,
              route:
                "https://github.com/LuciRift/LuciRift-Share/releases/latest",
              color: "orange",
            },
          ]);
        }
      })
      .catch(() => {
        // A failed release check is not worth surfacing; the tile simply
        // does not appear.
      });
  }, []);

  return (
    <>
      <Meta title={t("admin.title")} />

      <PageHeader
        title={<FormattedMessage id="admin.title" />}
        description={<FormattedMessage id="admin.description" />}
      />

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
        {managementOptions.map((item) => (
          <GlassCard
            key={item.route}
            interactive
            component={Link}
            href={item.route}
            radius="lg"
            className={classes.tile}
          >
            <ThemeIcon
              size={48}
              radius="md"
              variant="light"
              color={item.color}
              aria-hidden="true"
            >
              <item.icon size={24} />
            </ThemeIcon>

            <div style={{ minWidth: 0 }}>
              <Text fw={600}>{item.title}</Text>
              <Text size="sm" c="dimmed">
                {item.description}
              </Text>
            </div>

            <TbChevronRight
              size={18}
              className={classes.chevron}
              aria-hidden="true"
            />
          </GlassCard>
        ))}
      </SimpleGrid>

      <Center mt="xl" mb="lg">
        <Text size="xs" c="dimmed" className="lr-figure">
          <FormattedMessage id="admin.version" /> {process.env.VERSION}
        </Text>
      </Center>
    </>
  );
};

export default Admin;
