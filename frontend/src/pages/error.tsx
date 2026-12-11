import React from "react";
import { Button, Container, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { TbAlertTriangle, TbArrowLeft } from "react-icons/tb";
import Meta from "../components/Meta";
import useTranslate from "../hooks/useTranslate.hook";
import { useRouter } from "next/router";
import { FormattedMessage } from "react-intl";
import { safeRedirectPath } from "../utils/router.util";

export default function Error() {
  const t = useTranslate();
  const router = useRouter();

  const params = router.query.params
    ? (router.query.params as string).split(",").map((param) => {
        return t(`error.param.${param}`);
      })
    : [];

  return (
    <>
      <Meta title={t("error.title")} />

      <Container py={80}>
        <Stack align="center" gap="md" className="lr-rise">
          {/* Replaces a 100px numeral-styled Title that was announced as a
              heading but carried no words. */}
          <ThemeIcon
            size={80}
            radius="xl"
            variant="light"
            color="red"
            aria-hidden="true"
          >
            <TbAlertTriangle size={40} />
          </ThemeIcon>

          <Title order={2} ta="center" mt="sm">
            {t("error.description")}
          </Title>

          <Text ta="center" size="md" c="dimmed" className="lr-prose">
            <FormattedMessage
              id={`error.msg.${router.query.error || "default"}`}
              values={Object.fromEntries(
                [params].map((value, key) => [key.toString(), value]),
              )}
            />
          </Text>

          <Button
            mt="lg"
            size="md"
            leftSection={<TbArrowLeft size={17} />}
            onClick={() =>
              router.push(safeRedirectPath(router.query.redirect as string))
            }
          >
            {t("error.button.back")}
          </Button>
        </Stack>
      </Container>
    </>
  );
}
