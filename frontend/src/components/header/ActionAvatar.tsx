import { Avatar, Group, Menu, Text, UnstyledButton } from "@mantine/core";
import Link from "next/link";
import { TbChevronDown, TbDoorExit, TbSettings, TbUser } from "react-icons/tb";
import useUser from "../../hooks/user.hook";
import useTranslate from "../../hooks/useTranslate.hook";
import authService from "../../services/auth.service";
import { FormattedMessage } from "react-intl";
import { useStyles } from "./Header.styles";

/**
 * The account menu in the header.
 *
 * The trigger was a plain `<Box>` - a `div` with no role and no tabindex - so
 * the menu holding "My account", "Administration" and "Sign out" could not be
 * reached by keyboard at all. `UnstyledButton` renders a real `<button>`,
 * which restores focus, Enter/Space activation and the correct role.
 */
const ActionAvatar = () => {
  const { user } = useUser();
  const { classes, cx } = useStyles();
  const t = useTranslate();

  /* Falls back to "?" rather than crashing on a user with an empty name. */
  const initial = user?.username?.trim()?.charAt(0)?.toUpperCase() || "?";

  return (
    <Menu position="bottom-end" withinPortal width={200}>
      <Menu.Target>
        <UnstyledButton
          className={cx(classes.link, classes.withIcon)}
          aria-label={t("navbar.avatar.menu", { username: user?.username })}
        >
          <Group gap={8} wrap="nowrap">
            <Avatar size={24} radius="xl" color="lucirift" variant="filled">
              <Text size="xs" fw={600}>
                {initial}
              </Text>
            </Avatar>
            <Text size="sm" fw={500} className="lr-truncate" maw={120}>
              {user?.username}
            </Text>
            <TbChevronDown size={13} aria-hidden="true" />
          </Group>
        </UnstyledButton>
      </Menu.Target>

      <Menu.Dropdown>
        <Menu.Label>{user?.email || user?.username}</Menu.Label>

        <Menu.Item
          component={Link}
          href="/account"
          leftSection={<TbUser size={15} />}
        >
          <FormattedMessage id="navbar.avatar.account" />
        </Menu.Item>

        {user!.isAdmin && (
          <Menu.Item
            component={Link}
            href="/admin"
            leftSection={<TbSettings size={15} />}
          >
            <FormattedMessage id="navbar.avatar.admin" />
          </Menu.Item>
        )}

        <Menu.Divider />

        <Menu.Item
          color="red"
          onClick={async () => {
            await authService.signOut();
          }}
          leftSection={<TbDoorExit size={15} />}
        >
          <FormattedMessage id="navbar.avatar.signout" />
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
};

export default ActionAvatar;
