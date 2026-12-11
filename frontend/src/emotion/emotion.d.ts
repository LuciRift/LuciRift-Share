import "@mantine/core";

import type { EmotionStyles, EmotionSx } from "@mantine/emotion";

/**
 * Mantine 7 dropped `sx` and the emotion-flavoured `styles` callback from the
 * core prop types; @mantine/emotion puts them back, but only if they are
 * declared onto `BoxProps` like this.
 */
declare module "@mantine/core" {
  export interface BoxProps {
    sx?: EmotionSx;
    styles?: EmotionStyles;
  }
}
