import { ActionIcon } from "@mantine/core";
import { Dispatch, SetStateAction } from "react";
import { TbChevronDown, TbChevronUp, TbSelector } from "react-icons/tb";
import useTranslate from "../../hooks/useTranslate.hook";

export type TableSort = {
  property?: string;
  direction: "asc" | "desc";
};

/**
 * The sort toggle in a table header.
 *
 * Previously an icon-only `ActionIcon` with no accessible name at all, so it
 * announced as an unlabelled button. It now carries an `aria-label` naming the
 * column, and `aria-pressed` so the active sort is conveyed by more than the
 * chevron direction.
 */
const TableSortIcon = ({
  sort,
  setSort,
  property,
  label,
}: {
  sort: TableSort;
  setSort: Dispatch<SetStateAction<TableSort>>;
  property: string;
  /** Human-readable column name, used to build the accessible name. */
  label?: string;
}) => {
  const t = useTranslate();
  const isActive = sort.property === property;
  const name = label ?? property;

  return (
    <ActionIcon
      variant="subtle"
      color="gray"
      size="sm"
      aria-label={t("common.table.sort-by", { column: name })}
      aria-pressed={isActive}
      onClick={() =>
        setSort(
          isActive
            ? { property, direction: sort.direction === "asc" ? "desc" : "asc" }
            : { property, direction: "asc" },
        )
      }
    >
      {!isActive ? (
        <TbSelector />
      ) : sort.direction === "asc" ? (
        <TbChevronDown />
      ) : (
        <TbChevronUp />
      )}
    </ActionIcon>
  );
};

export default TableSortIcon;
