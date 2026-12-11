import { Box, Center, SegmentedControl, Stack, useMantineColorScheme } from "@mantine/core";
import { TbDeviceLaptop, TbMoon, TbSun } from "react-icons/tb";
import { FormattedMessage } from "react-intl";

/**
 * Mantine 9 persists the colour scheme and resolves "auto" against the system
 * preference itself, so this is now a thin control over `setColorScheme`
 * rather than a second copy of that state. The "system" option is spelled
 * "auto" to match; a value stored under the old spelling is migrated once by
 * ColorSchemePreferenceMigration.
 */
const ThemeSwitcher = () => {
  const { colorScheme, setColorScheme } = useMantineColorScheme();

  return (
    <Stack>
      <SegmentedControl
        value={colorScheme}
        onChange={(value) =>
          setColorScheme(value as "light" | "dark" | "auto")
        }
        data={[
          {
            label: (
              <Center>
                <TbMoon size={16} />
                <Box ml={10}>
                  <FormattedMessage id="account.theme.dark" />
                </Box>
              </Center>
            ),
            value: "dark",
          },
          {
            label: (
              <Center>
                <TbSun size={16} />
                <Box ml={10}>
                  <FormattedMessage id="account.theme.light" />
                </Box>
              </Center>
            ),
            value: "light",
          },
          {
            label: (
              <Center>
                <TbDeviceLaptop size={16} />
                <Box ml={10}>
                  <FormattedMessage id="account.theme.system" />
                </Box>
              </Center>
            ),
            value: "auto",
          },
        ]}
      />
    </Stack>
  );
};

export default ThemeSwitcher;
