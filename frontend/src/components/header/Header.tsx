import {
  Box,
  Burger,
  Container,
  Group,
  Paper,
  Stack,
  Text,
  Transition,
} from "@mantine/core";
import { useDisclosure, useWindowScroll } from "@mantine/hooks";
import Link from "next/link";
import { useRouter } from "next/router";
import { Fragment, ReactNode } from "react";
import useConfig from "../../hooks/config.hook";
import useUser from "../../hooks/user.hook";
import useTranslate from "../../hooks/useTranslate.hook";
import Logo from "../Logo";
import ActionAvatar from "./ActionAvatar";
import NavbarShareMenu from "./NavbarShareMenu";
import { useStyles, HEADER_HEIGHT } from "./Header.styles";
import { TbUpload } from "react-icons/tb";

type NavLink = {
  link?: string;
  label?: string;
  icon?: ReactNode;
  component?: ReactNode;
  action?: () => Promise<void>;
};

const Header = () => {
  const { user } = useUser();
  const router = useRouter();
  const config = useConfig();
  const t = useTranslate();

  const [opened, toggleOpened] = useDisclosure(false);
  const [scroll] = useWindowScroll();

  // Read straight from the router rather than mirroring it into state in an
  // effect: that left currentRoute empty on the first render, so no nav link
  // was highlighted until after hydration.
  const currentRoute = router.pathname;

  const authenticatedLinks: NavLink[] = [
    {
      link: "/upload",
      icon: <TbUpload size={15} />,
      label: t("navbar.upload"),
    },
    {
      component: <NavbarShareMenu />,
    },
    {
      component: <ActionAvatar />,
    },
  ];

  let unauthenticatedLinks: NavLink[] = [
    {
      link: "/auth/signIn",
      label: t("navbar.signin"),
    },
  ];

  if (config.get("share.allowUnauthenticatedShares")) {
    unauthenticatedLinks.unshift({
      link: "/upload",
      icon: <TbUpload size={15} />,
      label: t("navbar.upload"),
    });
  }

  if (config.get("general.showHomePage"))
    unauthenticatedLinks.unshift({
      link: "/",
      label: t("navbar.home"),
    });

  if (config.get("share.allowRegistration"))
    unauthenticatedLinks.push({
      link: "/auth/signUp",
      label: t("navbar.signup"),
    });

  const { classes, cx } = useStyles();

  const items = (
    <>
      {(user ? authenticatedLinks : unauthenticatedLinks).map((link, i) => {
        if (link.component) {
          return <Fragment key={i}>{link.component}</Fragment>;
        }

        const isActive = currentRoute == link.link;

        return (
          <Link
            key={i}
            href={link.link ?? ""}
            onClick={() => toggleOpened.close()}
            // Conveys the current page to assistive tech, which the styled
            // pill alone does not.
            aria-current={isActive ? "page" : undefined}
            className={cx(classes.link, {
              [classes.linkActive]: isActive,
              [classes.withIcon]: !!link.icon,
            })}
          >
            {link.icon}
            {link.label}
          </Link>
        );
      })}
    </>
  );

  return (
    <Box component="header" className={classes.root} mb={40}>
      <Container size="lg" px={0}>
        <div
          className={cx(classes.bar, { [classes.barScrolled]: scroll.y > 8 })}
        >
          {/* Decoration over the glass, under the controls. */}
          <div className={classes.sheen} aria-hidden="true" />

          <div className={classes.inner}>
            <Link
              href="/"
              className={classes.brand}
              aria-label={config.get("general.appName") || "Home"}
            >
              <Logo height={32} width={32} />
              <Text className={cx(classes.brandName, "lr-brand-name")}>
                {config.get("general.appName")}
              </Text>
            </Link>

            <Group gap={2} className={classes.links}>
              {items}
            </Group>

            <Burger
              opened={opened}
              onClick={() => toggleOpened.toggle()}
              size="sm"
              hiddenFrom="sm"
              aria-label={t(opened ? "navbar.menu.close" : "navbar.menu.open")}
            />

            <Transition
              transition="pop-top-right"
              duration={200}
              mounted={opened}
            >
              {(styles) => (
                <Paper className={classes.dropdown} style={styles}>
                  <Stack gap={2}>{items}</Stack>
                </Paper>
              )}
            </Transition>
          </div>
        </div>
      </Container>
    </Box>
  );
};

export { HEADER_HEIGHT };
export default Header;
