import { ActionIcon, Group, Text, Tooltip } from "@mantine/core";
import { TbRestore, TbTrash } from "react-icons/tb";
import { FileListItem } from "../../types/File.type";
import { byteToHumanSizeString } from "../../utils/fileSize.util";
import UploadProgressIndicator from "./UploadProgressIndicator";
import DataTable, { type DataColumn } from "../core/DataTable";
import FileTypeIcon from "../core/FileTypeIcon";
import useTranslate from "../../hooks/useTranslate.hook";

/**
 * The list of files queued for, or being, uploaded.
 *
 * Rewritten onto `DataTable`, which brings three fixes: the rows are rendered
 * with `Table.Td` so Mantine actually styles them (raw `<td>` inside `Table`
 * gets none of the theme), each file gets a type icon instead of bare text,
 * and the whole thing reflows to cards on a phone rather than scrolling
 * sideways.
 */
const FileList = <T extends FileListItem = FileListItem>({
  files,
  setFiles,
}: {
  files: T[];
  setFiles: (files: T[]) => void;
}) => {
  const t = useTranslate();

  // These used to splice and assign into `files` before copying it, which
  // mutated the array the parent holds in state: the copy handed to setFiles
  // was already the mutated one, so anything comparing the previous value saw
  // no change.
  const withDeletedFlag = (index: number, deleted: boolean) =>
    files.map((file, i) => (i === index ? ({ ...file, deleted } as T) : file));

  const remove = (index: number) => {
    const file = files[index];

    // A file still being uploaded has nothing on the server to mark as
    // deleted, so it leaves the list outright.
    setFiles(
      "uploadingProgress" in file
        ? files.filter((_, i) => i !== index)
        : withDeletedFlag(index, true),
    );
  };

  const restore = (index: number) => {
    if ("uploadingProgress" in files[index]) return;

    setFiles(withDeletedFlag(index, false));
  };

  const indexOf = (file: T) => files.indexOf(file);
  const isDeleted = (file: T) =>
    !("uploadingProgress" in file) && !!file.deleted;

  const columns: DataColumn<T>[] = [
    {
      key: "name",
      label: t("upload.filelist.name"),
      labelText: t("upload.filelist.name"),
      primary: true,
      render: (file) => (
        <Group gap="sm" wrap="nowrap">
          <FileTypeIcon name={file.name} size={32} />
          <Text
            size="sm"
            className="lr-break-token"
            /* Strikethrough alone would convey the pending deletion by
               appearance only; the dimmed label beside it says it in words. */
            td={isDeleted(file) ? "line-through" : undefined}
            c={isDeleted(file) ? "dimmed" : undefined}
          >
            {file.name}
            {isDeleted(file) && (
              <Text component="span" size="xs" c="dimmed" ml={6}>
                ({t("upload.filelist.removed")})
              </Text>
            )}
          </Text>
        </Group>
      ),
    },
    {
      key: "size",
      label: t("upload.filelist.size"),
      labelText: t("upload.filelist.size"),
      align: "right",
      nowrap: true,
      render: (file) => (
        <Text size="sm" c="dimmed" className="lr-figure">
          {byteToHumanSizeString(+file.size)}
        </Text>
      ),
    },
  ];

  return (
    <DataTable<T>
      columns={columns}
      rows={files}
      rowKey={(file) => `${file.name}-${indexOf(file)}`}
      actionsLabel={t("common.table.actions")}
      actions={(file) => {
        const index = indexOf(file);
        const uploadable = "uploadingProgress" in file;
        const uploading = uploadable && file.uploadingProgress !== 0;
        const removable = uploadable
          ? file.uploadingProgress === 0
          : !file.deleted;
        const restorable = !uploadable && !!file.deleted;

        return (
          <>
            {uploading && (
              <UploadProgressIndicator progress={file.uploadingProgress} />
            )}

            {removable && (
              <Tooltip label={t("upload.filelist.remove", { name: file.name })}>
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  className="lr-action-danger"
                  size="lg"
                  aria-label={t("upload.filelist.remove", { name: file.name })}
                  onClick={() => remove(index)}
                >
                  <TbTrash size={17} />
                </ActionIcon>
              </Tooltip>
            )}

            {restorable && (
              <Tooltip
                label={t("upload.filelist.restore", { name: file.name })}
              >
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  size="lg"
                  aria-label={t("upload.filelist.restore", { name: file.name })}
                  onClick={() => restore(index)}
                >
                  <TbRestore size={17} />
                </ActionIcon>
              </Tooltip>
            )}
          </>
        );
      }}
    />
  );
};

export default FileList;
