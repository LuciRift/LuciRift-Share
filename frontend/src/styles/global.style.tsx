import { Global, getHelpers } from "@mantine/emotion";

/**
 * `Global` moved from @mantine/core to @mantine/emotion in Mantine 7, and
 * `theme.colorScheme` went with it - the scheme is a data attribute on the
 * document now, which is what the `dark` selector resolves to.
 *
 * Unlike createStyles and sx, Global's callback is handed only the theme, so
 * the selector helpers are fetched explicitly. They are the same helpers the
 * other two receive as their last argument.
 */
const GlobalStyle = () => {
  return (
    <Global
      styles={(theme) => {
        const u = getHelpers(theme);

        return {
          a: {
            color: "inherit",
            textDecoration: "none",
          },
          "table.md, table.md th:nth-of-type(odd), table.md td:nth-of-type(odd)":
            {
              background: "rgba(220, 220, 220, 0.5)",

              [u.dark]: {
                background: "rgba(50, 50, 50, 0.5)",
              },
            },
          "table.md td": {
            paddingLeft: "0.5em",
            paddingRight: "0.5em",
          },
        };
      }}
    />
  );
};
export default GlobalStyle;
