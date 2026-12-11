import { Center, Loader, Skeleton, Stack } from "@mantine/core";

/**
 * The page-level loading state.
 *
 * `variant="skeleton"` is the preferred form: it reserves the space the real
 * content will occupy, so nothing jumps when the data lands. Unreserved async
 * content is a high-severity layout-shift fault, and a bare centred spinner
 * reserves nothing.
 *
 * `variant="spinner"` remains for the cases where the eventual shape is not
 * known - a form whose fields depend on the response, for instance.
 */
const CenterLoader = ({
  variant = "skeleton",
  rows = 5,
  label,
}: {
  variant?: "skeleton" | "spinner";
  rows?: number;
  /** Announced to assistive tech while loading. */
  label?: string;
}) => {
  if (variant === "spinner") {
    return (
      <Center style={{ height: "70vh" }}>
        <Loader aria-label={label} />
      </Center>
    );
  }

  return (
    <Stack gap="md" role="status" aria-busy="true" aria-label={label}>
      <Skeleton height={34} width="40%" radius="sm" />
      <Skeleton height={1} />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} height={52} radius="md" />
      ))}
    </Stack>
  );
};

export default CenterLoader;
