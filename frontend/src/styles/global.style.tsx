import { Global } from "@mantine/emotion";
import { PROSE_WIDTH, TOUCH_TARGET } from "./tokens";

/**
 * The Aurora Glass appearance layer.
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
         * `body` is deliberately left transparent so the html background
         * shows through: the aurora lives on its own fixed layer
         * (AuroraBackground), never on body. That keeps the backdrop out of
         * the page's scroll and stacking context, and it keeps body's computed
         * background-color at the plain scheme surface - which
         * e2e/04-theme.spec.ts pins to rgb(255, 255, 255) in light mode.
         */
        body: {
          minHeight: "100vh",
          fontFeatureSettings: "\"cv11\", \"ss01\"",
          textRendering: "optimizeLegibility",
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
        },

        a: {
          color: "inherit",
          textDecoration: "none",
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
         * Each value is here because it failed a measured contrast check, not
         * for taste:
         *   dimmed/placeholder - gray.6 is 3.32:1 on white, under the 4.5:1
         *     minimum for body text, and every secondary line uses it.
         *   *-light-color - the `light` variant's text sits on a pale tint of
         *     its own hue, so the stock shade 6 lands near 3:1. Shade 9 clears
         *     4.5:1 for grey, red, green and the brand. Amber cannot: no shade
         *     in Mantine's yellow or orange ramp reaches 4.5:1 on its own tint
         *     (orange.9 peaks at 3.96), so those two get an explicit dark
         *     value instead.
         * ------------------------------------------------------------------ */

        "html:root[data-mantine-color-scheme=\"light\"]": {
          "--mantine-color-dimmed": "#5f6672",
          "--mantine-color-placeholder": "#5f6672",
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
          "--mantine-color-dimmed": "#aeb6c2",
          "--mantine-color-placeholder": "#aeb6c2",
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
          borderRadius: theme.radius.sm,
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

        ".lr-mono": {
          fontFamily: theme.fontFamilyMonospace,
          fontVariantNumeric: "tabular-nums",
          letterSpacing: "-0.01em",
        },

        ".lr-prose": {
          maxWidth: PROSE_WIDTH,
          lineHeight: 1.65,
        },

        /* ------------------------------------------------------------------
         * Glass surfaces
         *
         * The sheen is a 1px gradient on the top edge, which is what reads as
         * a light source catching the panel. `isolation` keeps the ::before
         * from escaping into a parent's blend context.
         * ------------------------------------------------------------------ */

        ".lr-glass": {
          position: "relative",
          isolation: "isolate",
          background: "var(--lr-glass-bg)",
          backdropFilter: "blur(var(--lr-blur))",
          WebkitBackdropFilter: "blur(var(--lr-blur))",
          border: "1px solid var(--lr-glass-border)",
          boxShadow: "var(--lr-elevation-md)",

          "&::before": {
            content: "\"\"",
            position: "absolute",
            insetInline: 0,
            top: 0,
            height: 1,
            background:
              "linear-gradient(90deg, transparent, var(--lr-glass-sheen), transparent)",
            pointerEvents: "none",
          },
        },

        ".lr-glass-strong": {
          background: "var(--lr-glass-bg-solid)",
          backdropFilter: "blur(var(--lr-blur-strong))",
          WebkitBackdropFilter: "blur(var(--lr-blur-strong))",
        },

        /** Hover lift. Transform and shadow only - never width or height. */
        ".lr-lift": {
          transition:
            "transform var(--lr-duration-fast) var(--lr-ease-out), box-shadow var(--lr-duration-fast) var(--lr-ease-out), border-color var(--lr-duration-fast) var(--lr-ease-out)",

          "&:hover": {
            transform: "translateY(-2px)",
            boxShadow: "var(--lr-elevation-lg)",
            borderColor: "var(--lr-glass-sheen)",
          },

          "&:active": {
            transform: "translateY(0)",
          },
        },

        /* ------------------------------------------------------------------
         * Mantine component polish
         * ------------------------------------------------------------------ */

        /**
         * Filled buttons keep their solid background-color - the glow is a
         * box-shadow. e2e/04-theme.spec.ts reads the computed
         * background-color of the submit button and requires exactly
         * rgb(0, 49, 138), so a gradient fill here would fail the suite.
         */
        ".mantine-Button-root": {
          fontWeight: 600,
          letterSpacing: "-0.01em",
          transition:
            "transform var(--lr-duration-instant) var(--lr-ease-out), box-shadow var(--lr-duration-fast) var(--lr-ease-out), background-color var(--lr-duration-fast) var(--lr-ease-standard)",

          "&:active:not(:disabled)": {
            transform: "translateY(1px)",
          },

          "&[data-variant=\"filled\"]": {
            boxShadow: "var(--lr-glow-primary)",

            "&:hover:not(:disabled)": {
              boxShadow: "var(--lr-glow-primary-hover)",
              transform: "translateY(-1px)",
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
          transition:
            "transform var(--lr-duration-instant) var(--lr-ease-out), background-color var(--lr-duration-fast) var(--lr-ease-standard)",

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
            transform: "scale(1.06)",
          },

          "&:active:not(:disabled)": {
            transform: "scale(0.96)",
          },
        },

        /* Inputs: a calmer resting state, brand ring on focus. */
        ".mantine-TextInput-input, .mantine-PasswordInput-input, .mantine-NumberInput-input, .mantine-Textarea-input, .mantine-Select-input, .mantine-TagsInput-input, .mantine-MultiSelect-input":
          {
            transition:
              "border-color var(--lr-duration-fast) var(--lr-ease-standard), box-shadow var(--lr-duration-fast) var(--lr-ease-standard), background-color var(--lr-duration-fast) var(--lr-ease-standard)",

            "&:focus, &:focus-within": {
              borderColor: `var(--mantine-color-${theme.primaryColor}-filled)`,
              boxShadow: "0 0 0 3px var(--lr-focus-ring)",
            },
          },

        ".mantine-InputWrapper-label": {
          fontWeight: 600,
          marginBottom: "0.35rem",
        },

        /* Tables. The header row is a tinted, slightly sticky band. */
        ".mantine-Table-thead": {
          background: "var(--lr-glass-bg-subtle)",
        },

        ".mantine-Table-th": {
          fontWeight: 600,
          fontSize: theme.fontSizes.xs,
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          color: "var(--mantine-color-dimmed)",
          whiteSpace: "nowrap",
        },

        ".mantine-Table-tr": {
          transition:
            "background-color var(--lr-duration-fast) var(--lr-ease-standard)",
        },

        /* Modals get the strong glass treatment. */
        ".mantine-Modal-content, .mantine-Modal-header": {
          background: "var(--lr-glass-bg-solid)",
          backdropFilter: "blur(var(--lr-blur-strong))",
          WebkitBackdropFilter: "blur(var(--lr-blur-strong))",
        },

        ".mantine-Modal-content": {
          border: "1px solid var(--lr-glass-border)",
          boxShadow: "var(--lr-elevation-xl)",
        },

        ".mantine-Modal-title": {
          fontFamily: "var(--font-display), var(--font-body), sans-serif",
          fontSize: theme.fontSizes.lg,
          fontWeight: 700,
        },

        ".mantine-Menu-dropdown, .mantine-Popover-dropdown": {
          background: "var(--lr-glass-bg-solid)",
          backdropFilter: "blur(var(--lr-blur))",
          WebkitBackdropFilter: "blur(var(--lr-blur))",
          border: "1px solid var(--lr-glass-border)",
        },

        ".mantine-Notification-root": {
          background: "var(--lr-glass-bg-solid)",
          backdropFilter: "blur(var(--lr-blur))",
          WebkitBackdropFilter: "blur(var(--lr-blur))",
          border: "1px solid var(--lr-glass-border)",
          boxShadow: "var(--lr-elevation-lg)",
        },

        ".mantine-Tabs-tab": {
          fontWeight: 600,
          transition:
            "color var(--lr-duration-fast) var(--lr-ease-standard), border-color var(--lr-duration-fast) var(--lr-ease-standard)",
        },

        /* ------------------------------------------------------------------
         * Markdown blocks (imprint / privacy pages)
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
         * `reduced-motion` is the fourth requirement of the glass style. The
         * aurora stops drifting, reveals land instantly, and transitions
         * collapse - but nothing disappears, so no information is lost.
         * ------------------------------------------------------------------ */

        "@keyframes lr-rise": {
          from: { opacity: 0, transform: "translateY(12px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },

        "@keyframes lr-drift": {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "33%": { transform: "translate3d(3%, -4%, 0) scale(1.06)" },
          "66%": { transform: "translate3d(-3%, 3%, 0) scale(0.97)" },
        },

        "@keyframes lr-shimmer": {
          from: { backgroundPosition: "-200% 0" },
          to: { backgroundPosition: "200% 0" },
        },

        ".lr-rise": {
          animation:
            "lr-rise var(--lr-duration-slow) var(--lr-ease-spring) both",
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
