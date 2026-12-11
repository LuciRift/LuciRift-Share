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
  { name: "General", icon: <TbSettings /> },
  { name: "Email", icon: <TbMail /> },
  { name: "Share", icon: <TbShare /> },
  { name: "SMTP", icon: <TbAt /> },
  { name: "OAuth", icon: <TbSocial /> },
  { name: "LDAP", icon: <TbBinaryTree /> },
  { name: "S3", icon: <TbBucket /> },
  { name: "Legal", icon: <TbScale /> },
  { name: "Cache", icon: <TbServerBolt /> },
];

const useStyles = createStyles((theme) => ({
  activeLink: {
    // Replaces `theme.fn.variant({ variant: "light", color: ... })`, which
    // Mantine 7 removed. These variables hold the same pair of values and are
    // resolved per colour scheme by the stylesheet, so the active item no
    // longer needs a light/dark branch of its own.
    backgroundColor: `var(--mantine-color-${theme.primaryColor}-light)`,
    color: `var(--mantine-color-${theme.primaryColor}-light-color)`,

    borderRadius: theme.radius.sm,
    fontWeight: 600,
  },
}));

/**
 * Renders the contents of the configuration sidebar. Mantine 7 replaced the
 * standalone `Navbar` with AppShell.Navbar, which the call site supplies along
 * with the width and collapse behaviour that used to be props here.
 */
const ConfigurationNavBar = ({
  categoryId,
  setIsMobileNavBarOpened,
}: {
  categoryId: string;
  setIsMobileNavBarOpened: Dispatch<SetStateAction<boolean>>;
}) => {
  const { classes } = useStyles();
  return (
    <>
      <Text size="xs" c="dimmed" mb="sm">
        <FormattedMessage id="admin.config.title" />
      </Text>
      <Stack gap="xs">
        {categories.map((category) => (
          <Box
            p="xs"
            component={Link}
            onClick={() => setIsMobileNavBarOpened(false)}
            className={
              categoryId == category.name.toLowerCase()
                ? classes.activeLink
                : undefined
            }
            key={category.name}
            href={`/admin/config/${category.name.toLowerCase()}`}
          >
            <Group>
              <ThemeIcon
                variant={
                  categoryId == category.name.toLowerCase()
                    ? "filled"
                    : "light"
                }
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
        ))}
      </Stack>
      <Button
        mt="xl"
        variant="light"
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
