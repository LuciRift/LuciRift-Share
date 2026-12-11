import { Box, Group, Progress, Stack, Text } from "@mantine/core";
import { createStyles } from "@mantine/emotion";
import { useEffect, useRef, useState } from "react";
import { TbAlertTriangle, TbBolt, TbClockHour4 } from "react-icons/tb";
import { FormattedMessage } from "react-intl";
import { FileUpload } from "../../types/File.type";
import { byteToHumanSizeString } from "../../utils/fileSize.util";
import StatPill from "../core/StatPill";

const useStyles = createStyles((theme) => ({
  root: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    background: "var(--lr-glass-bg)",
    backdropFilter: "var(--lr-glass-filter)",
    WebkitBackdropFilter: "var(--lr-glass-filter)",
    border: "1px solid var(--lr-glass-border)",
    marginBottom: theme.spacing.md,
  },
}));

/** Smoothing factor for the rate estimate. Raw deltas between chunk callbacks
 *  swing wildly, which makes an unsmoothed figure unreadable. */
const SMOOTHING = 0.25;

export type UploadTotals = {
  totalBytes: number;
  uploadedBytes: number;
  percent: number;
  completed: number;
  failed: number;
  total: number;
};

export const summariseUpload = (files: FileUpload[]): UploadTotals => {
  let totalBytes = 0;
  let uploadedBytes = 0;
  let completed = 0;
  let failed = 0;

  for (const file of files) {
    totalBytes += file.size;

    if (file.uploadingProgress < 0) {
      failed++;
      continue;
    }

    if (file.uploadingProgress >= 100) {
      completed++;
      uploadedBytes += file.size;
      continue;
    }

    uploadedBytes += (file.size * file.uploadingProgress) / 100;
  }

  return {
    totalBytes,
    uploadedBytes,
    percent: totalBytes === 0 ? 0 : (uploadedBytes / totalBytes) * 100,
    completed,
    failed,
    total: files.length,
  };
};

/**
 * Aggregate progress for the whole share.
 *
 * The upload page previously showed only a 25px ring per file. Sending twenty
 * files gave no overall percentage, no byte count and no sense of how long was
 * left - which is exactly what someone waiting on a large transfer wants to
 * know, and why "show progress for multi-step processes" is a named guideline.
 *
 * Rate and time remaining are derived here rather than threaded through the
 * upload logic: this component already re-renders on every progress tick, and
 * keeping the estimate local means the upload path stays untouched.
 */
const UploadSummary = ({ files }: { files: FileUpload[] }) => {
  const { classes } = useStyles();
  const totals = summariseUpload(files);

  const [bytesPerSecond, setBytesPerSecond] = useState(0);
  const sample = useRef<{ at: number; bytes: number } | null>(null);

  useEffect(() => {
    const now = Date.now();
    const previous = sample.current;
    sample.current = { at: now, bytes: totals.uploadedBytes };

    if (!previous) return;

    const elapsed = (now - previous.at) / 1000;
    const delta = totals.uploadedBytes - previous.bytes;

    /* Ignore ticks that are too close together to measure, and any apparent
       loss of progress from a chunk being retried. */
    if (elapsed < 0.4 || delta <= 0) return;

    const instant = delta / elapsed;
    setBytesPerSecond((current) =>
      current === 0 ? instant : current + SMOOTHING * (instant - current),
    );
  }, [totals.uploadedBytes]);

  const remainingBytes = Math.max(0, totals.totalBytes - totals.uploadedBytes);
  const secondsLeft =
    bytesPerSecond > 0 ? Math.round(remainingBytes / bytesPerSecond) : null;

  return (
    <Box className={classes.root}>
      <Stack gap="xs">
        <Group justify="space-between" wrap="nowrap" gap="sm">
          <Text fw={600} size="sm">
            <FormattedMessage
              id="upload.summary.progress"
              values={{ done: totals.completed, total: totals.total }}
            />
          </Text>
          <Text fw={600} size="sm" className="lr-figure">
            {Math.floor(totals.percent)}%
          </Text>
        </Group>

        <Progress
          value={totals.percent}
          size="lg"
          radius="xl"
          striped
          animated
          /* The figures above and below carry the same information in text,
             so the bar itself is decoration to assistive tech. */
          aria-hidden="true"
        />

        <Group gap="xs" wrap="wrap">
          <StatPill
            value={`${byteToHumanSizeString(
              totals.uploadedBytes,
            )} / ${byteToHumanSizeString(totals.totalBytes)}`}
          />

          {bytesPerSecond > 0 && (
            <StatPill
              icon={<TbBolt size={13} />}
              value={`${byteToHumanSizeString(bytesPerSecond)}/s`}
            />
          )}

          {secondsLeft !== null && secondsLeft > 0 && (
            <StatPill
              icon={<TbClockHour4 size={13} />}
              value={formatDuration(secondsLeft)}
            />
          )}

          {totals.failed > 0 && (
            <StatPill
              icon={<TbAlertTriangle size={13} />}
              value={
                <Text component="span" size="xs" c="red" fw={600}>
                  <FormattedMessage
                    id="upload.summary.failed"
                    values={{ count: totals.failed }}
                  />
                </Text>
              }
            />
          )}
        </Group>
      </Stack>
    </Box>
  );
};

/** Compact "1h 4m" / "3m 20s" / "45s". A bare second count is unreadable
 *  once a transfer runs past a minute. */
const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`;

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    const rest = seconds % 60;
    return rest ? `${minutes}m ${rest}s` : `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
};

export default UploadSummary;
