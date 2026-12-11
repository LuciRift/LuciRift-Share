import { Anchor, Container, Stack, Text, Title } from "@mantine/core";
import Link from "next/link";
import type { ReactNode } from "react";
import GlassCard from "../core/GlassCard";
import Logo from "../Logo";

/**
 * The frame shared by sign in, sign up, TOTP and password reset.
 *
 * Those four screens each repeated their own `Container` / `Title` / `Paper`
 * stack with slightly different spacing and widths. Pulling the frame out
 * makes them consistent and means the heading level is declared once.
 *
 * The heading text is passed in and must not change: `04-theme.spec.ts` and
 * `01-auth.spec.ts` both look up `getByRole("heading", { name: "Welcome back" })`.
 */
const AuthShell = ({
  title,
  description,
  linkLabel,
  linkHref,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  /** Trailing link in the description line, e.g. "Sign up". */
  linkLabel?: ReactNode;
  linkHref?: string;
  children: ReactNode;
}) => (
  <Container size={440} py={48}>
    <Stack align="center" gap="xs" mb="xl">
      <Logo width={56} height={56} glow />

      <Title order={2} ta="center" fw={800} mt="sm">
        {title}
      </Title>

      {description && (
        <Text c="dimmed" size="sm" ta="center">
          {description}{" "}
          {linkLabel && linkHref && (
            <Anchor component={Link} href={linkHref} size="sm" fw={600}>
              {linkLabel}
            </Anchor>
          )}
        </Text>
      )}
    </Stack>

    <GlassCard strong p={30} radius="lg" className="lr-rise">
      {children}
    </GlassCard>
  </Container>
);

export default AuthShell;
