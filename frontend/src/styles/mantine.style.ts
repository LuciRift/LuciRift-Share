import { MantineTheme, MantineThemeOverride } from "@mantine/core";

/**
 * LuciRift Fileshare brand palette.
 *
 * Mantine expects exactly ten shades, lightest first. The brand colour
 * (#00318A) sits at index 6 because that is Mantine's default `primaryShade`
 * for the light scheme; index 8 is the dark-scheme default. Shades either side
 * are generated around hue 219 so that `theme.fn.*` helpers, hover states and
 * light variants stay visually consistent.
 */
const brand: MantineThemeOverride["colors"] = {
  lucirift: [
    "#E5EEFF",
    "#C3D8FE",
    "#93B7FB",
    "#5991F7",
    "#1A66F4",
    "#0449C8",
    "#00318A", // brand
    "#002975",
    "#002261",
    "#001B4D",
  ],
};

export default <MantineThemeOverride>{
  colors: brand,
  primaryColor: "lucirift",
  components: {
    Modal: {
      styles: (theme: MantineTheme) => ({
        title: {
          fontSize: theme.fontSizes.lg,
          fontWeight: 700,
        },
      }),
    },
  },
};
