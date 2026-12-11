import { Burger, Button, Group, Text } from "@mantine/core";
import Link from "next/link";
import { Dispatch, SetStateAction } from "react";
import { FormattedMessage } from "react-intl";
import useConfig from "../../../hooks/config.hook";
import useTranslate from "../../../hooks/useTranslate.hook";
import Logo from "../../Logo";

/**
 * Renders the contents of the configuration header. Mantine 7 removed the
 * standalone `Header` component, so the surrounding <header> element comes
 * from AppShell.Header at the call site, and `MediaQuery` gave way to the
 * `visibleFrom` / `hiddenFrom` props the components carry themselves.
 */
const ConfigurationHeader = ({
  isMobileNavBarOpened,
  setIsMobileNavBarOpened,
}: {
  isMobileNavBarOpened: boolean;
  setIsMobileNavBarOpened: Dispatch<SetStateAction<boolean>>;
}) => {
  const config = useConfig();
  const t = useTranslate();

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        height: "100%",
        padding: "0 var(--mantine-spacing-md)",
        background: "var(--lr-glass-bg)",
        backdropFilter: "var(--lr-glass-filter)",
        WebkitBackdropFilter: "var(--lr-glass-filter)",
        borderBottom: "1px solid var(--lr-glass-border)",
      }}
    >
      <Burger
        opened={isMobileNavBarOpened}
        onClick={() => setIsMobileNavBarOpened((o) => !o)}
        size="sm"
        mr="xl"
        hiddenFrom="sm"
        aria-label={t(
          isMobileNavBarOpened ? "navbar.menu.close" : "navbar.menu.open",
        )}
      />
      <Group justify="space-between" w="100%">
        <Link
          href="/"
          passHref
          aria-label={config.get("general.appName") || "Home"}
          style={{ display: "flex", alignItems: "center", minHeight: 44 }}
        >
          <Group gap="sm">
            <Logo height={32} width={32} />
            <Text fw={600} style={{ letterSpacing: "-0.025em" }}>
              {config.get("general.appName")}
            </Text>
          </Group>
        </Link>
        <Button
          variant="default"
          component={Link}
          href="/admin"
          visibleFrom="sm"
        >
          <FormattedMessage id="common.button.go-back" />
        </Button>
      </Group>
    </div>
  );
};

export default ConfigurationHeader;
