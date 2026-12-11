# Translating

LuciRift Fileshare ships with translations in `frontend/src/i18n/translations`.
Each locale is a single TypeScript file of message keys.

## Improving an existing language

1. Open `frontend/src/i18n/translations/<locale>.ts`
2. Edit the strings — keep the keys and any `{placeholders}` exactly as they are
3. Open a pull request

Keys that are missing from a locale fall back to `en-US`, so a partial
translation is still useful.

## Adding a new language

1. Copy `frontend/src/i18n/translations/en-US.ts` to `<language>-<COUNTRY>.ts`
   (for example `nb-NO.ts`)
2. Translate the values
3. Register the locale in `frontend/src/i18n/locales.ts`
4. Open a pull request

:::note
This fork does not use Crowdin. Translations are contributed directly through
pull requests.
:::
