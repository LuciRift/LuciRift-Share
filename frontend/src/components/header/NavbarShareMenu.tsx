import { Group, Menu, UnstyledButton } from "@mantine/core";
import Link from "next/link";
import { TbArrowLoopLeft, TbChevronDown, TbLink } from "react-icons/tb";
import { FormattedMessage } from "react-intl";
import useTranslate from "../../hooks/useTranslate.hook";
import { useStyles } from "./Header.styles";

/**
 * The shares menu in the header.
 *
 * Same fix as ActionAvatar: the trigger was a `<Box>`, so this menu was
 * unreachable without a mouse.
 */
const NavbarShareMenu = () => {
  const { classes, cx } = useStyles();
  const t = useTranslate();

  return (
    <Menu position="bottom-start" withinPortal width={190}>
      <Menu.Target>
        <UnstyledButton
          className={cx(classes.link, classes.withIcon)}
          aria-label={t("navbar.shares")}
        >
          <Group gap={6} wrap="nowrap">
            <TbLink size={15} aria-hidden="true" />
            <FormattedMessage id="navbar.shares" />
            <TbChevronDown size={13} aria-hidden="true" />
          </Group>
        </UnstyledButton>
      </Menu.Target>

      <Menu.Dropdown>
        <Menu.Item
          component={Link}
          href="/account/shares"
          leftSection={<TbLink size={15} />}
        >
          <FormattedMessage id="navbar.links.shares" />
        </Menu.Item>
        <Menu.Item
          component={Link}
          href="/account/reverseShares"
          leftSection={<TbArrowLoopLeft size={15} />}
        >
          <FormattedMessage id="navbar.links.reverse" />
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
};

export default NavbarShareMenu;
