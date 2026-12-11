import { Burger, Button, Group, Text, useMantineTheme } from "@mantine/core";
import Link from "next/link";
import { Dispatch, SetStateAction } from "react";
import { FormattedMessage } from "react-intl";
import useConfig from "../../../hooks/config.hook";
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
  const theme = useMantineTheme();
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        height: "100%",
        padding: "0 var(--mantine-spacing-md)",
      }}
    >
      <Burger
        opened={isMobileNavBarOpened}
        onClick={() => setIsMobileNavBarOpened((o) => !o)}
        size="sm"
        color={theme.colors.gray[6]}
        mr="xl"
        hiddenFrom="sm"
      />
      <Group justify="space-between" w="100%">
        <Link href="/" passHref>
          <Group>
            <Logo height={35} width={35} />
            <Text fw={600}>{config.get("general.appName")}</Text>
          </Group>
        </Link>
        <Button
          variant="light"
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
