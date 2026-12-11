import { Group, RingProgress, Text, ThemeIcon, Tooltip } from "@mantine/core";
import { TbAlertTriangle, TbCheck } from "react-icons/tb";
import useTranslate from "../../hooks/useTranslate.hook";

/**
 * Per-file upload state.
 *
 * Previously a bare green check for done and a red spinner for failed, neither
 * with any text - so the two states were distinguished by colour alone, which
 * is exactly what a colour-blind or screen reader user cannot do. Each state
 * now carries a tooltip and an accessible label, and the in-progress ring
 * reports its percentage.
 */
const UploadProgressIndicator = ({ progress }: { progress: number }) => {
  const t = useTranslate();

  if (progress > 0 && progress < 100) {
    const percent = Math.floor(progress);

    return (
      <Group
        gap={6}
        wrap="nowrap"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={t("upload.filelist.progress", { percent })}
      >
        <RingProgress
          sections={[{ value: progress, color: "lucirift" }]}
          thickness={3}
          size={28}
        />
        <Text size="xs" c="dimmed" className="lr-figure" w={32}>
          {percent}%
        </Text>
      </Group>
    );
  }

  if (progress >= 100) {
    return (
      <Tooltip label={t("upload.filelist.uploaded")}>
        <ThemeIcon
          color="green"
          variant="light"
          size={28}
          radius="xl"
          aria-label={t("upload.filelist.uploaded")}
          role="img"
        >
          <TbCheck size={16} />
        </ThemeIcon>
      </Tooltip>
    );
  }

  return (
    <Tooltip label={t("upload.filelist.failed")}>
      <ThemeIcon
        color="red"
        variant="light"
        size={28}
        radius="xl"
        aria-label={t("upload.filelist.failed")}
        role="img"
      >
        <TbAlertTriangle size={16} />
      </ThemeIcon>
    </Tooltip>
  );
};

export default UploadProgressIndicator;
