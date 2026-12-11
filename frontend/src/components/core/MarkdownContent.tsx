import { Anchor } from "@mantine/core";
import Markdown from "markdown-to-jsx";

/**
 * Renders the administrator-supplied imprint and privacy text.
 *
 * The imprint and privacy pages were byte-for-byte duplicates apart from
 * which config key they read, each carrying its own copy of the markdown
 * overrides - including a hardcoded `rgba(50,50,50,0.5)` / `rgba(220,220,220,0.5)`
 * pair chosen by a `useComputedColorScheme` call. Both now use the themed
 * surface variable, so there is no colour-scheme branch and no second copy to
 * keep in step.
 *
 * `lr-prose` caps the measure at ~68 characters; legal text running the full
 * width of a desktop window is the hardest kind of copy to read.
 */
const MarkdownContent = ({ children }: { children: string }) => (
  <div className="lr-prose">
    <Markdown
      options={{
        forceBlock: true,
        overrides: {
          pre: {
            props: {
              style: {
                background: "var(--lr-glass-bg-subtle)",
                border: "1px solid var(--lr-glass-border)",
                borderRadius: "var(--mantine-radius-md)",
                padding: "0.75em",
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
              },
            },
          },
          table: {
            props: {
              className: "md",
            },
          },
          a: {
            props: {
              target: "_blank",
              rel: "noreferrer",
            },
            component: Anchor,
          },
        },
      }}
    >
      {children}
    </Markdown>
  </div>
);

export default MarkdownContent;
