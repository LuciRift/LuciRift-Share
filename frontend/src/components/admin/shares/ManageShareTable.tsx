import { ActionIcon, Badge, Text, Tooltip } from "@mantine/core";
import { useClipboard } from "@mantine/hooks";
import { useModals } from "@mantine/modals";
import moment from "moment";
import { TbInfinity, TbLink, TbTrash } from "react-icons/tb";
import { FormattedMessage } from "react-intl";
import useConfig from "../../../hooks/config.hook";
import useTranslate from "../../../hooks/useTranslate.hook";
import { MyShare } from "../../../types/share.type";
import { byteToHumanSizeString } from "../../../utils/fileSize.util";
import toast from "../../../utils/toast.util";
import showShareLinkModal from "../../account/showShareLinkModal";
import DataTable, { type DataColumn } from "../../core/DataTable";

/**
 * The administration share list.
 *
 * Moved onto `DataTable`, which also resolves a latent mismatch: the old
 * skeleton rows rendered six cells against a seven-column header, and one of
 * those six was a `Table.Td` sitting among raw `<td>` elements. The shared
 * component derives the skeleton from the same column definitions as the
 * data, so the two cannot drift apart again.
 */
const ManageShareTable = ({
  shares,
  deleteShare,
  isLoading,
}: {
  shares: MyShare[];
  deleteShare: (share: MyShare) => void;
  isLoading: boolean;
}) => {
  const modals = useModals();
  const clipboard = useClipboard();
  const config = useConfig();
  const t = useTranslate();

  const columns: DataColumn<MyShare>[] = [
    {
      key: "id",
      label: t("account.shares.table.id"),
      labelText: t("account.shares.table.id"),
      primary: true,
      render: (share) => (
        <Text size="sm" fw={600} className="lr-figure lr-break-token">
          {share.id}
        </Text>
      ),
    },
    {
      key: "name",
      label: t("account.shares.table.name"),
      labelText: t("account.shares.table.name"),
      render: (share) => <Text size="sm">{share.name}</Text>,
    },
    {
      key: "creator",
      label: t("admin.shares.table.username"),
      labelText: t("admin.shares.table.username"),
      render: (share) =>
        share.creator ? (
          <Text size="sm">{share.creator.username}</Text>
        ) : (
          <Text size="sm" c="dimmed" fs="italic">
            <FormattedMessage id="admin.shares.table.anonymous" />
          </Text>
        ),
    },
    {
      key: "views",
      label: t("account.shares.table.visitors"),
      labelText: t("account.shares.table.visitors"),
      align: "right",
      nowrap: true,
      render: (share) => (
        <Text size="sm" className="lr-figure">
          {share.views}
        </Text>
      ),
    },
    {
      key: "size",
      label: t("account.shares.table.size"),
      labelText: t("account.shares.table.size"),
      align: "right",
      nowrap: true,
      render: (share) => (
        <Text size="sm" c="dimmed" className="lr-figure">
          {byteToHumanSizeString(share.size)}
        </Text>
      ),
    },
    {
      key: "expiration",
      label: t("account.shares.table.expiresAt"),
      labelText: t("account.shares.table.expiresAt"),
      nowrap: true,
      render: (share) =>
        moment(share.expiration).unix() === 0 ? (
          <Badge
            size="sm"
            variant="light"
            color="gray"
            leftSection={<TbInfinity size={11} />}
          >
            <FormattedMessage id="account.shares.table.expiry-never" />
          </Badge>
        ) : (
          <Tooltip label={moment(share.expiration).format("LLL")}>
            <Text size="sm" c="dimmed">
              {moment(share.expiration).fromNow()}
            </Text>
          </Tooltip>
        ),
    },
  ];

  return (
    <DataTable<MyShare>
      columns={columns}
      rows={shares}
      rowKey={(share) => share.id}
      loading={isLoading}
      loadingRows={10}
      actionsLabel={t("common.table.actions")}
      actions={(share) => (
        <>
          <Tooltip label={t("account.shares.table.copy", { share: share.id })}>
            <ActionIcon
              variant="subtle"
              color="gray"
              aria-label={t("account.shares.table.copy", { share: share.id })}
              onClick={() => {
                if (window.isSecureContext) {
                  clipboard.copy(
                    `${config.get("general.appUrl")}/s/${share.id}`,
                  );
                  toast.success(t("common.notify.copied-link"));
                } else {
                  showShareLinkModal(modals, share.id);
                }
              }}
            >
              <TbLink size={17} />
            </ActionIcon>
          </Tooltip>

          <Tooltip
            label={t("account.shares.table.delete", { share: share.id })}
          >
            <ActionIcon
              variant="subtle"
              color="gray"
              className="lr-action-danger"
              aria-label={t("account.shares.table.delete", { share: share.id })}
              onClick={() => deleteShare(share)}
            >
              <TbTrash size={17} />
            </ActionIcon>
          </Tooltip>
        </>
      )}
    />
  );
};

export default ManageShareTable;
