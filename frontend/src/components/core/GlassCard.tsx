import { Paper, type PaperProps } from "@mantine/core";
import { forwardRef, type ReactNode } from "react";

export type GlassCardProps = PaperProps & {
  children?: ReactNode;
  /** Forwarded to Paper, which is polymorphic - used for link cards. */
  component?: any;
  href?: string;
  /** Opaquer surface and a heavier blur. Use when text sits directly on the
   *  card over the aurora, where thin glass costs contrast. */
  strong?: boolean;
  /** Raise and brighten on hover. Only for cards that are themselves links or
   *  buttons - a lift on a static panel suggests an affordance that is not there. */
  interactive?: boolean;
};

/**
 * The one surface primitive for the app.
 *
 * Wraps `Paper`, so every `Paper` prop (component, href, p, radius, ...) still
 * works and it drops into the places that previously used
 * `<Paper withBorder>`. The glass itself comes from the `.lr-glass` rules in
 * global.style.tsx rather than inline styles, which keeps the recipe in one
 * place and resolved through the scheme-aware custom properties.
 *
 * `withBorder` and `shadow` are intentionally not forwarded: the glass class
 * already owns the border and elevation, and Mantine's own border would draw a
 * second, mismatched hairline on top.
 */
const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ strong, interactive, className, ...props }, ref) => (
    <Paper
      ref={ref}
      {...props}
      className={[
        "lr-glass",
        strong ? "lr-glass-strong" : "",
        interactive ? "lr-lift" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    />
  ),
);

GlassCard.displayName = "GlassCard";

export default GlassCard;
