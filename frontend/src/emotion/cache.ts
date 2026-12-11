import createCache from "@emotion/cache";

/**
 * One cache shared by the browser and the server renderer, so the styles the
 * server emits are the ones the client hydrates against.
 */
export const emotionCache = createCache({ key: "css" });
