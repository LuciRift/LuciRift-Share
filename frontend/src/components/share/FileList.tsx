import {
  ActionIcon,
  Group,
  Stack,
  Text,
  TextInput,
  Tooltip,
} from "@mantine/core";
import { useClipboard } from "@mantine/hooks";
import { useModals } from "@mantine/modals";
import { useMemo, useState } from "react";
import { TbDownload, TbEye, TbFileOff, TbLink } from "react-icons/tb";
import useTranslate from "../../hooks/useTranslate.hook";
import shareService from "../../services/share.service";
import { FileMetaData } from "../../types/File.type";
import { Share } from "../../types/share.type";
import { byteToHumanSizeString } from "../../utils/fileSize.util";
import toast from "../../utils/toast.util";
import { type TableSort } from "../core/SortIcon";
import showFilePreviewModal from "./modals/showFilePreviewModal";
import useConfig from "../../hooks/config.hook";
import DataTable, { type DataColumn } from "../core/DataTable";
import FileTypeIcon from "../core/FileTypeIcon";
import EmptyState from "../core/EmptyState";

/**
 * The files in a share, as the recipient sees them.
 *
 * Moved onto `DataTable`: the rows were raw `<td>` inside Mantine's `Table`,
 * which in Mantine 7+ means no theme styling reaches them at all. The actions
 * keep the accessible names they had - `02-share.spec.ts` clicks
 * "Download hello.txt" by name - but are now 44px targets with tooltips, and
 * each file carries a type icon.
 */
const FileList = ({
  files,
  share,
  isLoading,
}: {
  files: FileMetaData[];
  share?: Share;
  isLoading: boolean;
}) => {
  const clipboard = useClipboard();
  const modals = useModals();
  const t = useTranslate();
  const config = useConfig();

  const [sort, setSort] = useState<TableSort>({
    property: "name",
    direction: "desc",
  });

  const sortedFiles = useMemo(() => {
    if (files && sort.property) {
      return [...files].sort((a, b) => {
        const property = sort.property as keyof FileMetaData;
        if (sort.direction === "asc") {
          return a[property].localeCompare(b[property], undefined, {
            numeric: true,
          });
        }
        return b[property].localeCompare(a[property], undefined, {
          numeric: true,
        });
      });
    }
    return files;
  }, [files, sort]);

  const copyFileLink = (file: FileMetaData) => {
    const link = `${config.get("general.appUrl")}/api/shares/${
      share!.id
    }/files/${file.id}`;

    if (window.isSecureContext) {
      clipboard.copy(link);
      toast.success(t("common.notify.copied-link"));
    } else {
      modals.openModal({
        title: t("share.modal.file-link"),
        children: (
          <Stack align="stretch">
            <TextInput variant="filled" value={link} readOnly />
          </Stack>
        ),
      });
    }
  };

  const columns: DataColumn<FileMetaData>[] = [
    {
      key: "name",
      label: t("share.table.name"),
      labelText: t("share.table.name"),
      primary: true,
      sortable: true,
      render: (file) => (
        <Group gap="sm" wrap="nowrap">
          <FileTypeIcon name={file.name} size={34} />
          <Text size="sm" fw={500} className="lr-break-token">
            {file.name}
          </Text>
        </Group>
      ),
    },
    {
      key: "size",
      label: t("share.table.size"),
      labelText: t("share.table.size"),
      sortable: true,
      align: "right",
      nowrap: true,
      render: (file) => (
        <Text size="sm" c="dimmed" className="lr-figure">
          {file.size ? byteToHumanSizeString(parseInt(file.size)) : "-"}
        </Text>
      ),
    },
  ];

  return (
    <DataTable<FileMetaData>
      columns={columns}
      rows={sortedFiles ?? []}
      rowKey={(file) => file.id}
      loading={isLoading || !share}
      sort={sort}
      setSort={setSort}
      actionsLabel={t("common.table.actions")}
      empty={
        <EmptyState
          icon={<TbFileOff size={34} />}
          title={t("share.empty.title")}
          description={t("share.empty.description")}
          minHeight="30vh"
        />
      }
      actions={(file) => (
        <>
          {shareService.doesFileSupportPreview(file.name) && (
            <Tooltip label={t("share.file.preview", { name: file.name })}>
              <ActionIcon
                variant="subtle"
                color="gray"
                aria-label={t("share.file.preview", { name: file.name })}
                onClick={() => showFilePreviewModal(share!.id, file, modals)}
              >
                <TbEye size={18} />
              </ActionIcon>
            </Tooltip>
          )}

          {!share!.hasPassword && (
            <Tooltip label={t("share.file.copy-link", { name: file.name })}>
              <ActionIcon
                variant="subtle"
                color="gray"
                aria-label={t("share.file.copy-link", { name: file.name })}
                onClick={() => copyFileLink(file)}
              >
                <TbLink size={18} />
              </ActionIcon>
            </Tooltip>
          )}

          <Tooltip label={t("share.file.download", { name: file.name })}>
            <ActionIcon
              variant="subtle"
              color="gray"
              aria-label={t("share.file.download", { name: file.name })}
              onClick={async () => {
                await shareService.downloadFile(share!.id, file.id);
              }}
            >
              <TbDownload size={18} />
            </ActionIcon>
          </Tooltip>
        </>
      )}
    />
  );
};

export default FileList;
