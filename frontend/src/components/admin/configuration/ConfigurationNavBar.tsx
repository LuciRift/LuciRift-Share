import { Box, Button, Group, Stack, Text, ThemeIcon } from "@mantine/core";
import { createStyles } from "@mantine/emotion";
import Link from "next/link";
import { Dispatch, SetStateAction } from "react";
import {
  TbAt,
  TbBinaryTree,
  TbBucket,
  TbMail,
  TbScale,
  TbServerBolt,
  TbSettings,
  TbShare,
  TbSocial,
} from "react-icons/tb";
import { FormattedMessage } from "react-intl";

const categories = [
  { name: "General", icon: <TbSettings size={16} /> },
  { name: "Email", icon: <TbMail size={16} /> },
  { name: "Share", icon: <TbShare size={16} /> },
  { name: "SMTP", icon: <TbAt size={16} /> },
  { name: "OAuth", icon: <TbSocial size={16} /> },
  { name: "LDAP", icon: <TbBinaryTree size={16} /> },
  { name: "S3", icon: <TbBucket size={16} /> },
  { name: "Legal", icon: <TbScale size={16} /> },
  { name: "Cache", icon: <TbServerBolt size={16} /> },
];

const useStyles = createStyles((theme) => ({
  link: {
    display: "block",
    position: "relative",
    padding: `10px ${theme.spacing.sm}`,
    borderRadius: theme.radius.md,
    color: "var(--mantine-color-text)",
    transition:
      "background-color var(--lr-duration-fast) var(--lr-ease-standard), color var(--lr-duration-fast) var(--lr-ease-standard)",

    "&:hover": {
      backgroundColor: "var(--lr-glass-bg-subtle)",
    },
  },

  activeLink: {
    // Replaces `theme.fn.variant({ variant: "light", color: ... })`, which
    // Mantine 7 removed. These variables hold the same pair of values and are
    // resolved per colour scheme by the stylesheet, so the active item no
    // longer needs a light/dark branch of its own.
    backgroundColor: `var(--mantine-color-${theme.primaryColor}-light)`,
    color: `var(--mantine-color-${theme.primaryColor}-light-color)`,
    fontWeight: 600,

    /** A left rail on the active item, so the current category is not marked
     *  by background tint alone. */
    "&::before": {
      content: "\"\"",
      position: "absolute",
      left: 0,
      top: 8,
      bottom: 8,
      width: 3,
      borderRadius: 999,
      background: "currentColor",
    },
  },
}));

/**
 * Renders the contents of the configuration sidebar. Mantine 7 replaced the
 * standalone `Navbar` with AppShell.Navbar, which the call site supplies along
 * with the width and collapse behaviour that used to be props here.
 *
 * The `<nav>` landmark and the "Configuration" label are load-bearing:
 * `05-admin.spec.ts` asserts `getByRole("navigation").getByText("Configuration")`.
 */
const ConfigurationNavBar = ({
  categoryId,
  setIsMobileNavBarOpened,
}: {
  categoryId: string;
  setIsMobileNavBarOpened: Dispatch<SetStateAction<boolean>>;
}) => {
  const { classes, cx } = useStyles();

  return (
    <>
      <Text size="xs" c="dimmed" fw={600} tt="uppercase" mb="sm" px="sm">
        <FormattedMessage id="admin.config.title" />
      </Text>

      <Stack gap={4}>
        {categories.map((category) => {
          const isActive = categoryId == category.name.toLowerCase();

          return (
            <Box
              component={Link}
              onClick={() => setIsMobileNavBarOpened(false)}
              aria-current={isActive ? "page" : undefined}
              className={cx(classes.link, {
                [classes.activeLink]: isActive,
              })}
              key={category.name}
              href={`/admin/config/${category.name.toLowerCase()}`}
            >
              <Group gap="sm" wrap="nowrap">
                <ThemeIcon
                  variant={isActive ? "filled" : "light"}
                  size="md"
                  radius="md"
                  aria-hidden="true"
                >
                  {category.icon}
                </ThemeIcon>
                <Text size="sm">
                  <FormattedMessage
                    id={`admin.config.category.${category.name.toLowerCase()}`}
                  />
                </Text>
              </Group>
            </Box>
          );
        })}
      </Stack>

      <Button
        mt="xl"
        variant="default"
        component={Link}
        href="/admin"
        hiddenFrom="sm"
        onClick={() => setIsMobileNavBarOpened(false)}
      >
        <FormattedMessage id="common.button.go-back" />
      </Button>
    </>
  );
};

export default ConfigurationNavBar;
