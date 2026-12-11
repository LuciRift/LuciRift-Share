import { Center, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import type { ReactNode } from "react";

/**
 * The shared empty state: icon, heading, explanation, and a way out.
 *
 * Replaces the hand-rolled blocks in the shares and reverse-shares pages,
 * which each centred a `Title` and a `Text` at slightly different sizes and
 * offered no icon. An empty state should say what is missing *and* what to do
 * about it, so `action` is part of the shape rather than an afterthought.
 */
const EmptyState = ({
  icon,
  title,
  description,
  action,
  minHeight = "55vh",
}: {
  icon: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  minHeight?: string | number;
}) => (
  <Center style={{ minHeight }}>
    <Stack align="center" gap="md" className="lr-rise" maw={420}>
      <ThemeIcon
        size={72}
        radius="xl"
        variant="light"
        /* Decorative: the heading beneath it already names the state. */
        aria-hidden="true"
      >
        {icon}
      </ThemeIcon>

      <Title order={3} ta="center">
        {title}
      </Title>

      {description && (
        <Text c="dimmed" ta="center" size="sm">
          {description}
        </Text>
      )}

      {action}
    </Stack>
  </Center>
);

export default EmptyState;
