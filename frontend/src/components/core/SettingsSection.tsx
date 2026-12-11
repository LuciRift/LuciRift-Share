import { Box, Group, Text, ThemeIcon, Title } from "@mantine/core";
import type { ReactNode } from "react";
import GlassCard from "./GlassCard";

/**
 * One section of the account settings page.
 *
 * The page was six visually identical `<Paper withBorder p="xl">` blocks in a
 * column, each led by a bare `<Title order={5}>`. Nothing distinguished
 * "Password" from "Language" until you read it, and no section explained what
 * it was for. An icon and a one-line description per section make the page
 * scannable; `danger` marks the destructive one apart rather than leaving the
 * delete-account button sitting in the same visual weight as a language picker.
 */
const SettingsSection = ({
  icon,
  title,
  description,
  danger,
  children,
}: {
  icon: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  danger?: boolean;
  children: ReactNode;
}) => (
  <GlassCard
    p="xl"
    radius="lg"
    style={
      danger
        ? { borderColor: "var(--mantine-color-red-filled)" }
        : undefined
    }
  >
    <Group gap="md" align="flex-start" wrap="nowrap" mb="lg">
      <ThemeIcon
        size={40}
        radius="md"
        variant="light"
        color={danger ? "red" : undefined}
        aria-hidden="true"
      >
        {icon}
      </ThemeIcon>

      <Box style={{ minWidth: 0 }}>
        <Title order={4} c={danger ? "var(--lr-danger-text)" : undefined}>
          {title}
        </Title>
        {description && (
          <Text size="sm" c="dimmed" mt={2}>
            {description}
          </Text>
        )}
      </Box>
    </Group>

    {children}
  </GlassCard>
);

export default SettingsSection;
