import { Button, Group, Stack, Text, ThemeIcon } from "@mantine/core";
import { createStyles } from "@mantine/emotion";
import { Dropzone as MantineDropzone } from "@mantine/dropzone";
import { ForwardedRef, useRef } from "react";
import { TbCloudUpload, TbPlus, TbX } from "react-icons/tb";
import { FormattedMessage } from "react-intl";
import useTranslate from "../../hooks/useTranslate.hook";
import { FileUpload } from "../../types/File.type";
import { byteToHumanSizeString } from "../../utils/fileSize.util";
import toast from "../../utils/toast.util";

const useStyles = createStyles((theme, _, u) => ({
  wrapper: {
    marginBottom: theme.spacing.xl,
  },

  /**
   * The dropzone is the hero of the product, so it is a large glass panel
   * rather than the thin bordered box it was. Mantine's own dropzone styles
   * are overridden here because its default border and background would sit
   * on top of the glass.
   */
  dropzone: {
    position: "relative",
    overflow: "hidden",
    minHeight: 260,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: `calc(${theme.spacing.xl} * 1.5) ${theme.spacing.xl}`,
    background: "var(--lr-glass-bg)",
    backdropFilter: "var(--lr-glass-filter)",
    WebkitBackdropFilter: "var(--lr-glass-filter)",
    /* Strong rather than the hairline value: a dashed line reads lighter
       than a solid one at the same colour, so the hairline disappeared. */
    border: "2px dashed var(--lr-glass-border-strong)",
    transition:
      "border-color var(--lr-duration-medium) var(--lr-ease-out), background-color var(--lr-duration-medium) var(--lr-ease-out), transform var(--lr-duration-medium) var(--lr-ease-out), box-shadow var(--lr-duration-medium) var(--lr-ease-out)",

    [u.smallerThan("sm")]: {
      minHeight: 200,
      padding: theme.spacing.lg,
    },

    "&:hover:not([data-disabled])": {
      borderColor: `var(--mantine-color-${theme.primaryColor}-filled)`,
    },

    /**
     * The drag-active state. Mantine sets data-accept while a valid drag is
     * over the zone; previously nothing visual happened at all, so there was
     * no confirmation the drop would land.
     */
    "&[data-accept]": {
      borderColor: `var(--mantine-color-${theme.primaryColor}-filled)`,
      borderStyle: "solid",
      background: `var(--mantine-color-${theme.primaryColor}-light)`,
      transform: "scale(1.01)",
      boxShadow: "var(--lr-action-shadow-hover)",
    },

    "&[data-reject]": {
      borderColor: "var(--mantine-color-red-filled)",
      borderStyle: "solid",
      background: "var(--mantine-color-red-light)",
    },

    "&[data-disabled]": {
      opacity: 0.6,
      cursor: "not-allowed",
    },
  },

  icon: {
    transition: "transform var(--lr-duration-medium) var(--lr-ease-spring)",

    "[data-accept] &": {
      transform: "translateY(-6px) scale(1.08)",
    },
  },

  title: {
    letterSpacing: "-0.025em",
  },
}));

const Dropzone = ({
  title,
  isUploading,
  maxShareSize,
  onFilesChanged,
}: {
  title?: string;
  isUploading: boolean;
  maxShareSize: number;
  onFilesChanged: (files: FileUpload[]) => void;
}) => {
  const t = useTranslate();

  const { classes } = useStyles();
  const openRef = useRef<(() => void) | null>(null);

  return (
    <div className={classes.wrapper}>
      <MantineDropzone
        onReject={(e) => {
          toast.error(e[0].errors[0].message);
        }}
        disabled={isUploading}
        openRef={openRef as ForwardedRef<() => void>}
        onDrop={(droppedFiles) => {
          const fileSizeSum = droppedFiles.reduce((n, { size }) => n + size, 0);

          if (fileSizeSum > maxShareSize) {
            toast.error(
              t("upload.dropzone.notify.file-too-big", {
                maxSize: byteToHumanSizeString(maxShareSize),
              }),
            );
          } else {
            onFilesChanged(
              droppedFiles.map((file) =>
                Object.assign(file, { uploadingProgress: 0 }),
              ),
            );
          }
        }}
        className={classes.dropzone}
        radius="xl"
      >
        <Stack align="center" gap="xs" style={{ pointerEvents: "none" }}>
          <MantineDropzone.Accept>
            <ThemeIcon
              size={72}
              radius={24}
              variant="filled"
              className={classes.icon}
              aria-hidden="true"
            >
              <TbCloudUpload size={36} />
            </ThemeIcon>
          </MantineDropzone.Accept>

          <MantineDropzone.Reject>
            <ThemeIcon
              size={72}
              radius={24}
              variant="light"
              color="red"
              className={classes.icon}
              aria-hidden="true"
            >
              <TbX size={36} />
            </ThemeIcon>
          </MantineDropzone.Reject>

          <MantineDropzone.Idle>
            <ThemeIcon
              size={72}
              radius={24}
              variant="light"
              className={classes.icon}
              aria-hidden="true"
            >
              <TbCloudUpload size={36} />
            </ThemeIcon>
          </MantineDropzone.Idle>

          <Text
            ta="center"
            fw={600}
            size="xl"
            mt="md"
            className={classes.title}
          >
            {title || <FormattedMessage id="upload.dropzone.title" />}
          </Text>

          <Text ta="center" size="sm" c="dimmed" maw={420}>
            <FormattedMessage
              id="upload.dropzone.description"
              values={{ maxSize: byteToHumanSizeString(maxShareSize) }}
            />
          </Text>

          <Group mt="md">
            {/*
              A visible button as well as the whole-panel drop target. The
              panel was already clickable, but nothing said so - and a drag
              and drop affordance alone excludes anyone not using a pointer.
              `pointer-events: none` on the stack means the click still falls
              through to the dropzone itself, which opens the file picker.
            */}
            <Button
              size="md"
              leftSection={<TbPlus size={16} />}
              component="span"
              disabled={isUploading}
            >
              <FormattedMessage id="upload.dropzone.button.browse" />
            </Button>
          </Group>
        </Stack>
      </MantineDropzone>
    </div>
  );
};

export default Dropzone;
