import { ThemeIcon, type MantineColor } from "@mantine/core";
import {
  TbFile,
  TbFileCode,
  TbFileSpreadsheet,
  TbFileText,
  TbFileTypePdf,
  TbFileZip,
  TbMovie,
  TbMusic,
  TbPhoto,
  TbPresentation,
} from "react-icons/tb";
import type { ComponentType } from "react";

/**
 * Maps a file name to an icon and a colour.
 *
 * Driven by the extension rather than the `mime-types` lookup: the lists below
 * are the categories worth distinguishing *visually*, and a MIME string would
 * still have to be bucketed into exactly these groups. Extensions are also
 * what the sender sees, so the icon matches their mental model of the file.
 *
 * The colour is the point as much as the glyph - a column of identical grey
 * document icons conveys nothing, while a blue image / violet video / amber
 * archive split makes the contents of a share readable at a glance.
 */
const CATEGORIES: {
  icon: ComponentType<{ size?: number | string }>;
  color: MantineColor;
  extensions: string[];
}[] = [
  {
    icon: TbPhoto,
    color: "blue",
    extensions: [
      "png",
      "jpg",
      "jpeg",
      "gif",
      "webp",
      "avif",
      "svg",
      "bmp",
      "ico",
      "tif",
      "tiff",
      "heic",
      "heif",
    ],
  },
  {
    icon: TbMovie,
    color: "violet",
    extensions: [
      "mp4",
      "mkv",
      "mov",
      "avi",
      "webm",
      "wmv",
      "flv",
      "m4v",
      "mpeg",
      "mpg",
    ],
  },
  {
    icon: TbMusic,
    color: "pink",
    extensions: [
      "mp3",
      "wav",
      "flac",
      "aac",
      "ogg",
      "m4a",
      "opus",
      "wma",
      "aiff",
    ],
  },
  {
    icon: TbFileTypePdf,
    color: "red",
    extensions: ["pdf"],
  },
  {
    icon: TbFileZip,
    color: "orange",
    extensions: [
      "zip",
      "rar",
      "7z",
      "tar",
      "gz",
      "bz2",
      "xz",
      "zst",
      "iso",
      "dmg",
    ],
  },
  {
    icon: TbFileSpreadsheet,
    color: "green",
    extensions: ["xls", "xlsx", "xlsm", "csv", "tsv", "ods", "numbers"],
  },
  {
    icon: TbPresentation,
    color: "yellow",
    extensions: ["ppt", "pptx", "odp", "key"],
  },
  {
    icon: TbFileCode,
    color: "cyan",
    extensions: [
      "js",
      "mjs",
      "cjs",
      "ts",
      "tsx",
      "jsx",
      "json",
      "yml",
      "yaml",
      "toml",
      "xml",
      "html",
      "htm",
      "css",
      "scss",
      "sass",
      "less",
      "py",
      "rb",
      "go",
      "rs",
      "java",
      "kt",
      "c",
      "h",
      "cpp",
      "hpp",
      "cs",
      "php",
      "sh",
      "bash",
      "ps1",
      "sql",
      "lua",
      "swift",
      "dart",
      "vue",
      "svelte",
    ],
  },
  {
    icon: TbFileText,
    color: "indigo",
    extensions: [
      "txt",
      "md",
      "rtf",
      "doc",
      "docx",
      "odt",
      "pages",
      "log",
      "epub",
    ],
  },
];

const extensionOf = (name: string) => {
  const dot = name.lastIndexOf(".");
  /* A leading dot means a dotfile (".env"), not an extension. */
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
};

export const fileTypeOf = (name: string) => {
  const extension = extensionOf(name);
  const match = CATEGORIES.find((c) => c.extensions.includes(extension));
  return match ?? { icon: TbFile, color: "gray" as MantineColor };
};

/**
 * `aria-hidden` throughout: the file name sits next to the icon in every
 * place this is used, so announcing a redundant "image file" would just add
 * noise for screen reader users.
 */
const FileTypeIcon = ({ name, size = 34 }: { name: string; size?: number }) => {
  const { icon: Icon, color } = fileTypeOf(name);

  return (
    <ThemeIcon
      variant="light"
      color={color}
      size={size}
      radius="md"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <Icon size={Math.round(size * 0.55)} />
    </ThemeIcon>
  );
};

export default FileTypeIcon;
