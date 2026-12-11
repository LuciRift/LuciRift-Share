import { useMantineColorScheme } from "@mantine/core";
import { useEffect } from "react";
import userPreferences from "../../utils/userPreferences.util";

/**
 * Carries a colour scheme chosen before the Mantine 9 upgrade into Mantine's
 * own storage, once.
 *
 * Earlier releases kept the choice in a `preferences` localStorage entry and
 * spelled "follow the system" as `system`; Mantine persists it itself and
 * spells that `auto`. Without this a user who had deliberately pinned light or
 * dark would silently be put back on the system setting.
 *
 * Renders nothing, and has to live inside MantineProvider because that is
 * where `useMantineColorScheme` is available.
 */
const ColorSchemePreferenceMigration = () => {
  const { setColorScheme } = useMantineColorScheme();

  useEffect(() => {
    const legacy = userPreferences.get("colorScheme");
    if (!legacy) return;

    if (legacy === "light" || legacy === "dark") {
      setColorScheme(legacy);
    } else if (legacy === "system") {
      setColorScheme("auto");
    }

    userPreferences.remove("colorScheme");
  }, [setColorScheme]);

  return null;
};

export default ColorSchemePreferenceMigration;
