import { Box, Group, Skeleton, Stack, Table, Text } from "@mantine/core";
import { createStyles } from "@mantine/emotion";
import { useMediaQuery } from "@mantine/hooks";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import GlassCard from "./GlassCard";
import TableSortIcon, { type TableSort } from "./SortIcon";

/**
 * Row action icons are 34px of visible control carrying a 44px hit area
 * (global.style.tsx). A 10px gutter makes the pitch exactly 44, so the hit
 * areas tile edge to edge instead of overlapping their neighbour - which is
 * what a 4px gutter did, putting part of every icon's target inside the next
 * icon's.
 */
const ACTION_GAP = 10;

export type DataColumn<T> = {
  /** Stable key, also used as the sort property when `sortable` is set. */
  key: string;
  label: ReactNode;
  render: (row: T) => ReactNode;
  /** Plain-text column name, used for the sort button's accessible name and
   *  as the field label in the stacked card layout. */
  labelText?: string;
  sortable?: boolean;
  align?: "left" | "right";
  /** The identifying column. Shown as the card's heading on narrow screens
   *  and never repeated as a labelled field there. */
  primary?: boolean;
  nowrap?: boolean;
  width?: number | string;
};

const useStyles = createStyles((theme) => ({
  /**
   * The table sits inside the same glass panel every other surface uses,
   * rather than floating loose on the page. `overflow: hidden` is what lets
   * the tinted header band and the last row meet the panel's 24px corners
   * instead of squaring them off.
   */
  panel: {
    overflow: "hidden",
  },

  scroll: {
    display: "block",
    /* Still the escape hatch for a wide table on a tablet, but the card
     * layout below `sm` means phones no longer rely on it. */
    overflowX: "auto",
  },

  card: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    background: "var(--lr-glass-bg-subtle)",
    border: "1px solid var(--lr-glass-border)",
  },

  field: {
    display: "flex",
    justifyContent: "space-between",
    gap: theme.spacing.sm,
    minWidth: 0,
  },

  cardActions: {
    paddingTop: theme.spacing.sm,
    borderTop: "1px solid var(--lr-glass-border)",
  },
}));

/**
 * The table used by every list in the app.
 *
 * Two things it fixes outright:
 *
 *   1. **Styling.** Every list previously wrote raw `<thead>/<tr>/<td>` inside
 *      Mantine's `Table`. Mantine 7 moved cell styling onto `Table.Thead`,
 *      `Table.Tr` and `Table.Td`, so those tables rendered with no padding, no
 *      borders, no hover and no striping - unstyled HTML inside a styled
 *      wrapper. This uses the subcomponents, so the theme reaches them.
 *   2. **Mobile.** `overflowX: auto` on a five-column table means sideways
 *      scrolling on a phone. Below `sm` each row becomes a card with labelled
 *      fields instead.
 *
 * The two layouts are mutually exclusive rather than both rendered and
 * CSS-toggled: duplicating every cell would leave two copies of each file name
 * in the DOM, which breaks `getByText` lookups (Playwright's strict mode
 * rejects a locator matching two elements) and double-announces to screen
 * readers.
 *
 * `loading` renders skeletons at the real row height so the layout does not
 * shift when data lands.
 */
const DataTable = <T,>({
  columns,
  rows,
  rowKey,
  actions,
  actionsLabel,
  loading,
  loadingRows = 5,
  sort,
  setSort,
  empty,
}: {
  columns: DataColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Trailing action controls. Rendered in an unlabelled final column. */
  actions?: (row: T) => ReactNode;
  /** Accessible name for the actions column header, which is visually empty. */
  actionsLabel?: string;
  loading?: boolean;
  loadingRows?: number;
  sort?: TableSort;
  setSort?: Dispatch<SetStateAction<TableSort>>;
  /** Shown instead of the table when there are no rows and nothing is loading. */
  empty?: ReactNode;
}) => {
  const { classes } = useStyles();
  /* Undefined during SSR and the first client render, so this starts on the
   * table and only switches once the query resolves - no hydration mismatch. */
  const isNarrow = useMediaQuery("(max-width: 48em)");

  if (!loading && rows.length === 0 && empty) return <>{empty}</>;

  /* ---------------------------------------------------------------- cards -- */

  if (isNarrow) {
    if (loading) {
      return (
        <Stack gap="sm">
          {Array.from({ length: loadingRows }).map((_, i) => (
            <Skeleton key={i} height={104} radius="md" />
          ))}
        </Stack>
      );
    }

    const primary = columns.find((c) => c.primary) ?? columns[0];
    const rest = columns.filter((c) => c !== primary);

    return (
      <Stack gap="sm">
        {rows.map((row) => (
          <Box key={rowKey(row)} className={classes.card}>
            {/*
              The actions sit on their own row at the foot of the card rather
              than beside the title. Four 44px targets cannot share a 375px
              line with a wrapping share ID: they wrapped three-and-one and
              pushed the title into a narrow column.
            */}
            <Box style={{ minWidth: 0, fontWeight: 600 }}>
              {primary.render(row)}
            </Box>

            <Stack gap={6} mt="sm">
              {rest.map((column) => {
                const value = column.render(row);
                // A label with nothing beside it is noise on a card, where
                // there is no column to keep alignment with.
                if (value === null || value === undefined || value === "") {
                  return null;
                }
                return (
                  <div key={column.key} className={classes.field}>
                    <Text size="xs" c="dimmed" style={{ flexShrink: 0 }}>
                      {column.label}
                    </Text>
                    <Text size="sm" ta="right" style={{ minWidth: 0 }}>
                      {value}
                    </Text>
                  </div>
                );
              })}
            </Stack>

            {actions && (
              <Group gap={ACTION_GAP} mt="sm" className={classes.cardActions}>
                {actions(row)}
              </Group>
            )}
          </Box>
        ))}
      </Stack>
    );
  }

  /* ---------------------------------------------------------------- table -- */

  return (
    <GlassCard className={classes.panel} p={0}>
      <Box className={classes.scroll}>
        <Table highlightOnHover={!loading} verticalSpacing="md">
          <Table.Thead>
            <Table.Tr>
              {columns.map((column) => (
                <Table.Th
                  key={column.key}
                  style={{
                    width: column.width,
                    textAlign: column.align ?? "left",
                  }}
                >
                  <Group
                    gap={4}
                    wrap="nowrap"
                    justify={
                      column.align === "right" ? "flex-end" : "flex-start"
                    }
                  >
                    {column.label}
                    {column.sortable && sort && setSort && (
                      <TableSortIcon
                        sort={sort}
                        setSort={setSort}
                        property={column.key}
                        label={column.labelText}
                      />
                    )}
                  </Group>
                </Table.Th>
              ))}
              {actions && (
                <Table.Th style={{ textAlign: "right", width: 1 }}>
                  {/* Visually empty, but the column still needs a name. */}
                  <Box component="span" style={visuallyHidden}>
                    {actionsLabel}
                  </Box>
                </Table.Th>
              )}
            </Table.Tr>
          </Table.Thead>

          <Table.Tbody>
            {loading
              ? Array.from({ length: loadingRows }).map((_, i) => (
                  <Table.Tr key={i}>
                    {columns.map((column) => (
                      <Table.Td key={column.key}>
                        <Skeleton height={20} />
                      </Table.Td>
                    ))}
                    {actions && (
                      <Table.Td>
                        <Skeleton height={28} width={96} />
                      </Table.Td>
                    )}
                  </Table.Tr>
                ))
              : rows.map((row) => (
                  <Table.Tr key={rowKey(row)}>
                    {columns.map((column) => (
                      <Table.Td
                        key={column.key}
                        style={{
                          textAlign: column.align ?? "left",
                          whiteSpace: column.nowrap ? "nowrap" : undefined,
                          maxWidth: column.width,
                        }}
                      >
                        {column.render(row)}
                      </Table.Td>
                    ))}
                    {actions && (
                      <Table.Td>
                        <Group
                          gap={ACTION_GAP}
                          justify="flex-end"
                          wrap="nowrap"
                        >
                          {actions(row)}
                        </Group>
                      </Table.Td>
                    )}
                  </Table.Tr>
                ))}
          </Table.Tbody>
        </Table>
      </Box>
    </GlassCard>
  );
};

/** Off-screen but readable by assistive tech - not `display: none`, which
 *  would hide it from screen readers too. */
const visuallyHidden = {
  position: "absolute" as const,
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap" as const,
  borderWidth: 0,
};

export default DataTable;
