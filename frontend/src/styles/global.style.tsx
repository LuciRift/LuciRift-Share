import { Global } from "@mantine/emotion";
import { PROSE_WIDTH, TOUCH_TARGET } from "./tokens";

/**
 * The appearance layer.
 *
 * Written against Mantine's documented static classes
 * (`.mantine-{Component}-{selector}`) and its `data-*` attributes, both of
 * which are a supported styling surface. Doing it here rather than through a
 * `styles` callback per component in the theme means each surface is declared
 * once, reads top to bottom, and resolves through the CSS variables published
 * by cssVariables.ts - so light and dark can never disagree.
 *
 * `Global` comes from @mantine/emotion (it moved out of @mantine/core in
 * Mantine 7) and is handed only the theme, so the scheme-dependent values are
 * taken from custom properties instead of a `u.dark` branch.
 */
export type GlobalFonts = {
  display: string;
  body: string;
  mono: string;
};

/**
 * `fonts` carries the family names next/font generated at build time.
 *
 * They are declared on `:root` rather than applied through next/font's
 * `.variable` class on a wrapper element - the documented "without a wrapper"
 * approach for the Pages Router. It matters here because Mantine declares
 * `--mantine-font-family` on `:root` in terms of `var(--font-body)`: if that
 * variable only existed on an inner element, the declaration would be invalid
 * at computed-value time on `:root` and every component would silently fall
 * back to the system font.
 */
const GlobalStyle = ({ fonts }: { fonts: GlobalFonts }) => {
  return (
    <Global
      styles={(theme) => ({
        ":root": {
          "--font-display": fonts.display,
          "--font-body": fonts.body,
          "--font-mono": fonts.mono,
        },

        /* ------------------------------------------------------------------
         * Base
         * ------------------------------------------------------------------ */

        "*, *::before, *::after": {
          boxSizing: "border-box",
        },

        html: {
          /* Keeps anchored content clear of the floating header. */
          scrollPaddingTop: "calc(var(--lr-header-height) + 1rem)",
          WebkitTextSizeAdjust: "100%",
        },

        /**
         * `body` carries no background of its own: the page tint, the overhead
         * wash and the grid all live on the fixed PageBackdrop layer. That
         * keeps the backdrop out of the page's scroll and stacking context,
         * and it keeps body's computed background-color at the plain scheme
         * surface - which e2e/04-theme.spec.ts pins to rgb(255, 255, 255) in
         * light mode.
         */
        body: {
          minHeight: "100vh",
          textRendering: "optimizeLegibility",
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
        },

        a: {
          color: "inherit",
          textDecoration: "none",
        },

        /**
         * Headings are tightly tracked, and the tightening scales with size:
         * -0.025em reads as confident on a 48px display line and as cramped
         * on a 14px one. Mantine's `Title` sizes come from the theme; the
         * tracking belongs here because it is appearance, not scale.
         */
        "h1, h2, h3, h4, h5, h6, .mantine-Title-root": {
          letterSpacing: "-0.025em",
          textWrap: "balance",
        },

        /* ------------------------------------------------------------------
         * Colour corrections
         *
         * These override Mantine's own values rather than adding new ones, so
         * they cannot live in the CSS-variables resolver: Mantine ships these
         * declarations in its stylesheet, and whether the resolver's <style>
         * wins depends on injection order. `html:root[...]` outranks Mantine's
         * `:root[...]` on specificity, so the result does not depend on order.
         *
         * The dimmed values pin secondary text to the two zinc shades the
         * site uses - #52525B on light, #A1A1AA on dark - rather than letting
         * Mantine pick from the tuple (it would take #D4D4D8 on dark, which
         * is nearly as bright as body text and flattens the hierarchy). Both
         * measure above 7:1 against their page.
         *
         * The `*-light-color` values are here because the stock ones failed a
         * measured contrast check: the `light` variant's text sits on a pale
         * tint of its own hue, so shade 6 lands near 3:1. Shade 9 clears
         * 4.5:1 for grey, red, green and the brand. Amber cannot - no shade
         * in Mantine's yellow or orange ramp reaches 4.5:1 on its own tint
         * (orange.9 peaks at 3.96) - so those two get an explicit dark value.
         * ------------------------------------------------------------------ */

        "html:root[data-mantine-color-scheme=\"light\"]": {
          "--mantine-color-dimmed": "var(--lr-fg-muted)",
          "--mantine-color-placeholder": "var(--lr-fg-muted)",
          "--mantine-color-gray-light-color": "var(--mantine-color-gray-8)",
          "--mantine-color-red-light-color": "var(--mantine-color-red-9)",
          "--mantine-color-green-light-color": "var(--mantine-color-green-9)",
          "--mantine-color-lucirift-light-color":
            "var(--mantine-color-lucirift-9)",
          "--mantine-color-yellow-light-color": "#7a4f00",
          "--mantine-color-orange-light-color": "#8a3d00",
          "--lr-danger-text": "var(--mantine-color-red-9)",
        },

        "html:root[data-mantine-color-scheme=\"dark\"]": {
          "--mantine-color-dimmed": "var(--lr-fg-muted)",
          "--mantine-color-placeholder": "var(--lr-fg-muted)",
          "--lr-danger-text": "var(--mantine-color-red-4)",
          "--mantine-color-anchor": "var(--mantine-color-lucirift-3)",
        },

        /* ------------------------------------------------------------------
         * Touch targets
         *
         * 44x44 minimum. Controls that can afford it grow to meet it; the
         * icon buttons in table rows keep their 34px visual size and get an
         * invisible hit area instead, which is the only way to hold the row
         * height down without putting the real target out of reach.
         *
         * `overflow: visible` is load-bearing: Mantine sets `overflow: hidden`
         * on these roots, which clips the ::after back to the element's own
         * box and silently undoes the whole thing.
         * ------------------------------------------------------------------ */

        ".mantine-Button-root:not([data-compact])": {
          minHeight: "var(--lr-touch-target)",
        },

        [[
          ".mantine-Input-input:not(textarea)",
          ".mantine-PasswordInput-innerInput",
          ".mantine-Tabs-tab",
        ].join(", ")]: {
          minHeight: "var(--lr-touch-target)",
        },

        /*
         * Badge labels ship at 9-10px in Mantine's smaller sizes, which is
         * below what any of this app's chips should render at. The floor is
         * set here rather than by chasing `size` props, so badges added later
         * inherit it.
         */
        ".mantine-Badge-label": {
          fontSize: "max(11px, var(--badge-fz))",
          textTransform: "none",
          letterSpacing: "0.01em",
          fontWeight: 500,
        },

        ".mantine-Switch-track": {
          position: "relative",
          overflow: "visible",

          "&::after": {
            content: "\"\"",
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            minWidth: TOUCH_TARGET,
            minHeight: TOUCH_TARGET,
            width: "100%",
            height: "100%",
          },
        },

        /* ------------------------------------------------------------------
         * Focus
         *
         * Glassmorphism carries a conditional accessibility rating, and
         * `visible-focus` is one of its stated requirements. A 2px ring with
         * an offset meets the WCAG 2.2 focus-appearance guidance; nothing in
         * the app is allowed to remove it.
         * ------------------------------------------------------------------ */

        ":focus-visible": {
          outline: `2px solid ${theme.colors.lucirift[4]}`,
          outlineOffset: 2,
        },

        /* Mantine draws its own ring on these, so avoid doubling up. */
        ".mantine-Button-root:focus-visible, .mantine-ActionIcon-root:focus-visible":
          {
            outlineOffset: 3,
          },

        /* ------------------------------------------------------------------
         * Long tokens
         *
         * File names, share IDs and share URLs are unbroken strings that force
         * horizontal overflow otherwise - flagged as a high-severity layout
         * fault. `anywhere` is scoped to these helpers rather than applied to
         * all prose, where it would break ordinary words.
         * ------------------------------------------------------------------ */

        ".lr-break-token": {
          minInlineSize: 0,
          overflowWrap: "anywhere",
        },

        ".lr-truncate": {
          minInlineSize: 0,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        },

        /**
         * Figures - byte counts, visitor counts, share IDs - stay in Rubik
         * and get tabular figures, so columns line up without the typeface
         * changing mid-sentence. Only genuine code uses the mono family.
         */
        ".lr-figure": {
          fontVariantNumeric: "tabular-nums",
          fontFeatureSettings: "\"tnum\"",
          letterSpacing: "-0.005em",
        },

        ".lr-prose": {
          maxWidth: PROSE_WIDTH,
          lineHeight: 1.65,
        },

        /* ------------------------------------------------------------------
         * Glass
         *
         * One recipe, used by every raised surface in the app - cards, the
         * header pill, menus, modals, notifications, chips. The bright top
         * edge is the first `inset` shadow in the recipe rather than a
         * pseudo-element, which keeps it on rounded corners and costs
         * nothing.
         * ------------------------------------------------------------------ */

        ".lr-glass": {
          background: "var(--lr-glass-bg)",
          backdropFilter: "var(--lr-glass-filter)",
          WebkitBackdropFilter: "var(--lr-glass-filter)",
          border: "1px solid var(--lr-glass-border)",
          boxShadow: "var(--lr-glass-shadow)",
        },

        ".lr-glass-strong": {
          background: "var(--lr-glass-bg-solid)",
        },

        /**
         * The eyebrow chip that labels a section - a small glass pill with a
         * brand dot. Lifted straight from the site, where it is what gives
         * each section a title without a second heading level.
         */
        ".lr-eyebrow": {
          display: "inline-flex",
          alignItems: "center",
          gap: "0.5rem",
          padding: "0.25rem 0.75rem",
          borderRadius: "var(--lr-radius-pill)",
          fontSize: 12,
          fontWeight: 500,
          lineHeight: 1.5,
          color: "var(--mantine-color-dimmed)",
          background: "var(--lr-glass-bg)",
          backdropFilter: "var(--lr-glass-filter)",
          WebkitBackdropFilter: "var(--lr-glass-filter)",
          border: "1px solid var(--lr-glass-border)",
          boxShadow: "var(--lr-glass-shadow)",

          "&::before": {
            content: "\"\"",
            width: 5,
            height: 5,
            borderRadius: "50%",
            background: `var(--mantine-color-${theme.primaryColor}-filled)`,
            flexShrink: 0,
          },
        },

        /**
         * Hover lift. `translate` and `scale` are animated as their own
         * properties rather than through `transform`, so a component that
         * also sets `transform` cannot cancel the lift - and neither
         * triggers layout.
         */
        ".lr-lift": {
          transition: [
            "border-color var(--lr-duration-medium) var(--lr-ease-out)",
            "box-shadow var(--lr-duration-medium) var(--lr-ease-out)",
            "translate var(--lr-duration-medium) var(--lr-ease-out)",
            "scale var(--lr-duration-medium) var(--lr-ease-out)",
          ].join(", "),

          "&:hover": {
            translate: "0 -3px",
            boxShadow: "var(--lr-glass-shadow-hover)",
            borderColor: "var(--lr-glass-border-strong)",
          },

          "&:active": {
            translate: "0 -1px",
          },
        },

        /* ------------------------------------------------------------------
         * Buttons
         * ------------------------------------------------------------------ */

        /**
         * Filled buttons keep their solid background-color: the sheen is a
         * background *image* over it and the glow a box-shadow, so neither
         * touches the computed `background-color`. e2e/04-theme.spec.ts reads
         * that value on the submit button and requires exactly
         * rgb(0, 49, 138), which a gradient fill would break.
         */
        ".mantine-Button-root": {
          fontWeight: 600,
          letterSpacing: "-0.005em",
          transition: [
            "background-color var(--lr-duration-fast) var(--lr-ease-standard)",
            "border-color var(--lr-duration-fast) var(--lr-ease-standard)",
            "box-shadow var(--lr-duration-fast) var(--lr-ease-out)",
            "translate var(--lr-duration-fast) var(--lr-ease-out)",
          ].join(", "),

          "&:active:not(:disabled)": {
            translate: "0 1px",
          },

          /**
           * `:not([data-variant])` is load-bearing. Mantine only writes
           * `data-variant` when the prop is passed explicitly, and `filled`
           * is the default - so a plain `<Button>`, which is most of them,
           * carries no attribute at all. Matching only `[data-variant=
           * "filled"]` silently skipped every primary action in the app.
           */
          "&:not([data-variant]), &[data-variant=\"filled\"]": {
            backgroundImage: "var(--lr-action-sheen)",
            /**
             * The glow takes its hue from the button's own fill, so a
             * destructive action glows red rather than brand blue.
             * `--button-bg` is set by Mantine whenever `color` is given and
             * absent on the primary, which is what the fallback covers.
             */
            boxShadow: [
              "inset 0 1px 0 rgba(255, 255, 255, 0.22)",
              "0 1px 2px rgba(0, 0, 0, 0.18)",
              "0 8px 20px -8px color-mix(in oklab, var(--button-bg, var(--mantine-primary-color-filled)) 70%, transparent)",
            ].join(", "),

            "&:hover:not(:disabled)": {
              boxShadow: [
                "inset 0 1px 0 rgba(255, 255, 255, 0.26)",
                "0 1px 2px rgba(0, 0, 0, 0.2)",
                "0 12px 28px -8px color-mix(in oklab, var(--button-bg, var(--mantine-primary-color-filled)) 85%, transparent)",
              ].join(", "),
              translate: "0 -1px",
            },

            "&:disabled, &[data-disabled]": {
              backgroundImage: "none",
              boxShadow: "none",
            },
          },

          /**
           * The secondary action, and the single most-reused shape on the
           * site: the same glass as a card, in a pill.
           */
          "&[data-variant=\"default\"]": {
            background: "var(--lr-glass-bg)",
            backdropFilter: "var(--lr-glass-filter)",
            WebkitBackdropFilter: "var(--lr-glass-filter)",
            borderColor: "var(--lr-glass-border)",
            boxShadow: "var(--lr-glass-shadow)",

            "&:hover:not(:disabled)": {
              borderColor: "var(--lr-glass-border-strong)",
              boxShadow: "var(--lr-glass-shadow-hover)",
              translate: "0 -1px",
            },
          },
        },

        /**
         * Expands the hit area to the 44x44 minimum without enlarging the
         * icon. The visible control stays 34px (`size="lg"` from the theme),
         * which is what suits a table row.
         */
        [[
          ".mantine-ActionIcon-root",
          ".mantine-PasswordInput-visibilityToggle",
          ".mantine-Burger-root",
        ].join(", ")]: {
          position: "relative",
          overflow: "visible",
          transition: [
            "scale var(--lr-duration-fast) var(--lr-ease-out)",
            "background-color var(--lr-duration-fast) var(--lr-ease-standard)",
            "color var(--lr-duration-fast) var(--lr-ease-standard)",
          ].join(", "),

          "&::after": {
            content: "\"\"",
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            minWidth: TOUCH_TARGET,
            minHeight: TOUCH_TARGET,
            width: "100%",
            height: "100%",
          },

          "&:hover:not(:disabled)": {
            scale: "1.08",
          },

          "&:active:not(:disabled)": {
            scale: "0.95",
          },
        },

        /**
         * Row actions are quiet at rest and come forward on hover.
         *
         * They used to be four `light` icons in four different hues - orange
         * edit, blue info, brand copy, red delete - repeated on every row, so
         * a list of twenty shares showed eighty coloured chips and the eye had
         * nowhere to rest. Colour now marks one thing only: the destructive
         * action, and only once you are on it.
         */
        ".mantine-ActionIcon-root[data-variant=\"subtle\"]": {
          color: "var(--mantine-color-dimmed)",

          "&:hover:not(:disabled)": {
            color: "var(--mantine-color-text)",
            backgroundColor: "var(--lr-hover)",
          },
        },

        ".lr-action-danger": {
          "&:hover:not(:disabled), &:focus-visible": {
            color: "var(--lr-danger-text)",
            backgroundColor: "var(--mantine-color-red-light)",
          },
        },

        /* ------------------------------------------------------------------
         * Inputs
         * ------------------------------------------------------------------ */

        ".mantine-TextInput-input, .mantine-PasswordInput-input, .mantine-NumberInput-input, .mantine-Textarea-input, .mantine-Select-input, .mantine-TagsInput-input, .mantine-MultiSelect-input":
          {
            background: "var(--lr-glass-bg-subtle)",
            borderColor: "var(--lr-glass-border)",
            transition: [
              "border-color var(--lr-duration-fast) var(--lr-ease-standard)",
              "box-shadow var(--lr-duration-fast) var(--lr-ease-standard)",
              "background-color var(--lr-duration-fast) var(--lr-ease-standard)",
            ].join(", "),

            "&:hover:not(:disabled):not(:focus)": {
              borderColor: "var(--lr-glass-border-strong)",
            },

            "&:focus, &:focus-within": {
              background: "var(--lr-glass-bg)",
              borderColor: `var(--mantine-color-${theme.primaryColor}-filled)`,
              boxShadow: "0 0 0 3px var(--lr-focus-ring)",
            },
          },

        ".mantine-InputWrapper-label": {
          fontWeight: 500,
          fontSize: theme.fontSizes.sm,
          marginBottom: "0.35rem",
        },

        /* ------------------------------------------------------------------
         * Surfaces
         * ------------------------------------------------------------------ */

        ".mantine-Table-thead": {
          background: "var(--lr-glass-bg-subtle)",
        },

        ".mantine-Table-th": {
          fontWeight: 500,
          fontSize: 11,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          color: "var(--mantine-color-dimmed)",
          whiteSpace: "nowrap",
        },

        ".mantine-Table-tr": {
          transition:
            "background-color var(--lr-duration-fast) var(--lr-ease-standard)",
        },

        ".mantine-Table-tbody tr[data-hover]:hover, .mantine-Table-tr[data-hover]:hover":
          {
            background: "var(--lr-hover)",
          },

        ".mantine-Modal-content, .mantine-Modal-header": {
          background: "var(--lr-glass-bg-solid)",
          backdropFilter: "var(--lr-glass-filter)",
          WebkitBackdropFilter: "var(--lr-glass-filter)",
        },

        ".mantine-Modal-content": {
          border: "1px solid var(--lr-glass-border)",
          boxShadow: "var(--lr-glass-shadow-hover)",
        },

        ".mantine-Modal-title": {
          fontSize: theme.fontSizes.lg,
          fontWeight: 600,
          letterSpacing: "-0.025em",
        },

        ".mantine-Menu-dropdown, .mantine-Popover-dropdown": {
          background: "var(--lr-glass-bg-solid)",
          backdropFilter: "var(--lr-glass-filter)",
          WebkitBackdropFilter: "var(--lr-glass-filter)",
          border: "1px solid var(--lr-glass-border)",
          boxShadow: "var(--lr-glass-shadow)",
        },

        ".mantine-Menu-item": {
          borderRadius: "var(--lr-radius-control)",
          transition:
            "background-color var(--lr-duration-instant) var(--lr-ease-standard)",
        },

        ".mantine-Notification-root": {
          background: "var(--lr-glass-bg-solid)",
          backdropFilter: "var(--lr-glass-filter)",
          WebkitBackdropFilter: "var(--lr-glass-filter)",
          border: "1px solid var(--lr-glass-border)",
          boxShadow: "var(--lr-glass-shadow-hover)",
        },

        ".mantine-Tabs-tab": {
          fontWeight: 500,
          transition: [
            "color var(--lr-duration-instant) var(--lr-ease-standard)",
            "background-color var(--lr-duration-instant) var(--lr-ease-standard)",
            "border-color var(--lr-duration-instant) var(--lr-ease-standard)",
          ].join(", "),
        },

        /* ------------------------------------------------------------------
         * Markdown blocks (imprint / privacy / share descriptions)
         *
         * Replaces hardcoded rgba(220,220,220,0.5) / rgba(50,50,50,0.5), which
         * bypassed the theme entirely and had to be kept in sync by hand.
         * ------------------------------------------------------------------ */

        "table.md": {
          borderCollapse: "collapse",
          width: "100%",
        },

        "table.md th, table.md td": {
          padding: "0.5rem 0.75rem",
          border: "1px solid var(--lr-glass-border)",
        },

        "table.md th:nth-of-type(odd), table.md td:nth-of-type(odd)": {
          background: "var(--lr-glass-bg-subtle)",
        },

        /* ------------------------------------------------------------------
         * Motion
         *
         * `reduced-motion` is one of the glass style's stated requirements.
         * Reveals land instantly and transitions collapse - but nothing
         * disappears, so no information is lost.
         * ------------------------------------------------------------------ */

        "@keyframes lr-rise": {
          from: { opacity: 0, translate: "0 12px" },
          to: { opacity: 1, translate: "0 0" },
        },

        "@keyframes lr-pop": {
          from: { opacity: 0, scale: "0.96" },
          to: { opacity: 1, scale: "1" },
        },

        "@keyframes lr-shimmer": {
          from: { backgroundPosition: "-200% 0" },
          to: { backgroundPosition: "200% 0" },
        },

        ".lr-rise": {
          animation: "lr-rise var(--lr-duration-slow) var(--lr-ease-out) both",
        },

        ".lr-pop": {
          animation:
            "lr-pop var(--lr-duration-medium) var(--lr-ease-spring) both",
        },

        "@media (prefers-reduced-motion: reduce)": {
          "*, *::before, *::after": {
            animationDuration: "0.01ms !important",
            animationIterationCount: "1 !important",
            transitionDuration: "0.01ms !important",
            scrollBehavior: "auto !important",
          },
        },
      })}
    />
  );
};

export default GlobalStyle;
