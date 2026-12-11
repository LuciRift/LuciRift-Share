import { useModals } from "@mantine/modals";

/**
 * The modals context, as the `show*Modal` helpers take it.
 *
 * Mantine 9 stopped exporting `ModalsContextProps` from the package root and
 * its exports map blocks the deep `@mantine/modals/lib/context` path the
 * helpers used to import, so the type is derived from the hook instead - which
 * is the same object and cannot drift from it.
 */
export type ModalsContextProps = ReturnType<typeof useModals>;
