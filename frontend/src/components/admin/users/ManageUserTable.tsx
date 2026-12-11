import {
  ActionIcon,
  Badge,
  Group,
  Text,
  ThemeIcon,
  Tooltip,
} from "@mantine/core";
import { useModals } from "@mantine/modals";
import { TbCheck, TbEdit, TbMinus, TbTrash } from "react-icons/tb";
import User from "../../../types/user.type";
import showUpdateUserModal from "./showUpdateUserModal";
import DataTable, { type DataColumn } from "../../core/DataTable";
import useTranslate from "../../../hooks/useTranslate.hook";

/**
 * The administration user list.
 *
 * On `DataTable` now, which renders proper `Table.Td` cells - the raw `<td>`
 * elements this used received none of Mantine's table styling. The cells are
 * still real table cells, which `05-admin.spec.ts` relies on when it looks up
 * `getByRole("cell", { name: "e2eadmin" })`.
 *
 * The admin column was a lone tick with nothing in the negative case, so an
 * empty cell meant both "not an admin" and, to a screen reader, nothing at
 * all. Both states are now explicit and labelled.
 */
const ManageUserTable = ({
  users,
  getUsers,
  deleteUser,
  isLoading,
}: {
  users: User[];
  getUsers: () => void;
  deleteUser: (user: User) => void;
  isLoading: boolean;
}) => {
  const modals = useModals();
  const t = useTranslate();

  const columns: DataColumn<User>[] = [
    {
      key: "username",
      label: t("admin.users.table.username"),
      labelText: t("admin.users.table.username"),
      primary: true,
      render: (user) => (
        <Group gap="xs" wrap="nowrap">
          <Text size="sm" fw={600} className="lr-break-token">
            {user.username}
          </Text>
          {user.isLdap && (
            <Badge size="xs" variant="light">
              LDAP
            </Badge>
          )}
        </Group>
      ),
    },
    {
      key: "email",
      label: t("admin.users.table.email"),
      labelText: t("admin.users.table.email"),
      render: (user) => (
        <Text size="sm" c="dimmed" className="lr-break-token">
          {user.email}
        </Text>
      ),
    },
    {
      key: "isAdmin",
      label: t("admin.users.table.admin"),
      labelText: t("admin.users.table.admin"),
      nowrap: true,
      render: (user) =>
        user.isAdmin ? (
          <ThemeIcon
            color="green"
            variant="light"
            size="sm"
            role="img"
            aria-label={t("admin.users.table.admin.yes")}
          >
            <TbCheck size={14} />
          </ThemeIcon>
        ) : (
          <ThemeIcon
            color="gray"
            variant="light"
            size="sm"
            role="img"
            aria-label={t("admin.users.table.admin.no")}
          >
            <TbMinus size={14} />
          </ThemeIcon>
        ),
    },
  ];

  return (
    <DataTable<User>
      columns={columns}
      rows={users}
      rowKey={(user) => user.id}
      loading={isLoading}
      loadingRows={10}
      actionsLabel={t("common.table.actions")}
      actions={(user) => (
        <>
          {user.isLdap ? null : (
            <Tooltip
              label={t("admin.users.table.edit", { username: user.username })}
            >
              <ActionIcon
                variant="subtle"
                color="gray"
                aria-label={t("admin.users.table.edit", {
                  username: user.username,
                })}
                onClick={() => showUpdateUserModal(modals, user, getUsers)}
              >
                <TbEdit size={17} />
              </ActionIcon>
            </Tooltip>
          )}

          <Tooltip
            label={t("admin.users.table.delete", { username: user.username })}
          >
            <ActionIcon
              variant="subtle"
              color="gray"
              className="lr-action-danger"
              aria-label={t("admin.users.table.delete", {
                username: user.username,
              })}
              onClick={() => deleteUser(user)}
            >
              <TbTrash size={17} />
            </ActionIcon>
          </Tooltip>
        </>
      )}
    />
  );
};

export default ManageUserTable;
