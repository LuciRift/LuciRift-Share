import {
  Alert,
  AppShell,
  Badge,
  Box,
  Button,
  Container,
  Group,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";

import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { TbInfoCircle } from "react-icons/tb";
import { FormattedMessage } from "react-intl";
import Meta from "../../../components/Meta";
import AdminConfigInput from "../../../components/admin/configuration/AdminConfigInput";
import ConfigurationHeader from "../../../components/admin/configuration/ConfigurationHeader";
import ConfigurationNavBar from "../../../components/admin/configuration/ConfigurationNavBar";
import LogoConfigInput from "../../../components/admin/configuration/LogoConfigInput";
import TestEmailButton from "../../../components/admin/configuration/TestEmailButton";
import CenterLoader from "../../../components/core/CenterLoader";
import useConfig from "../../../hooks/config.hook";
import useTranslate from "../../../hooks/useTranslate.hook";
import configService from "../../../services/config.service";
import { AdminConfig, UpdateConfig } from "../../../types/config.type";
import { camelToKebab } from "../../../utils/string.util";
import toast from "../../../utils/toast.util";

export default function AppShellDemo() {
  const router = useRouter();
  const t = useTranslate();

  const [isMobileNavBarOpened, setIsMobileNavBarOpened] = useState(false);
  const isMobile = useMediaQuery("(max-width: 560px)");
  const config = useConfig();

  const categoryId = (router.query.category as string | undefined) ?? "general";

  const [configVariables, setConfigVariables] = useState<AdminConfig[]>();
  const [updatedConfigVariables, setUpdatedConfigVariables] = useState<
    UpdateConfig[]
  >([]);

  const [logo, setLogo] = useState<File | null>(null);

  const isEditingAllowed = (): boolean => {
    return !configVariables || configVariables[0].allowEdit;
  };

  const saveConfigVariables = async () => {
    if (logo) {
      configService
        .changeLogo(logo)
        .then(() => {
          setLogo(null);
          toast.success(t("admin.config.notify.logo-success"));
        })
        .catch(toast.axiosError);
    }

    if (updatedConfigVariables.length > 0) {
      await configService
        .updateMany(updatedConfigVariables)
        .then(() => {
          setUpdatedConfigVariables([]);
          toast.success(t("admin.config.notify.success"));
        })
        .catch(toast.axiosError);
      void config.refresh();
    } else {
      toast.success(t("admin.config.notify.no-changes"));
    }
  };

  const updateConfigVariable = (configVariable: UpdateConfig) => {
    const updated =
      configVariable.key === "general.appUrl"
        ? { ...configVariable, value: sanitizeUrl(configVariable.value) }
        : configVariable;

    const index = updatedConfigVariables.findIndex(
      (item) => item.key === updated.key,
    );

    // The matching branch used to assign into the state array in place and
    // never call the setter, so editing an already-edited variable a second
    // time did not re-render - the field showed the old value while a
    // different one was queued for saving.
    setUpdatedConfigVariables(
      index > -1
        ? updatedConfigVariables.map((item, i) =>
            i === index ? { ...item, ...updated } : item,
          )
        : [...updatedConfigVariables, updated],
    );
  };

  const sanitizeUrl = (url: string): string => {
    return url.endsWith("/") ? url.slice(0, -1) : url;
  };

  useEffect(() => {
    configService.getByCategory(categoryId).then((configVariables) => {
      setConfigVariables(configVariables);
    });
  }, [categoryId]);

  return (
    <>
      <Meta title={t("admin.config.title")} />
      <AppShell
        header={{ height: 60 }}
        navbar={{
          width: { sm: 200, lg: 300 },
          breakpoint: "sm",
          collapsed: { mobile: !isMobileNavBarOpened },
        }}
        styles={{
          main: {
            background:
              "light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-8))",
          },
        }}
      >
        <AppShell.Header>
          <ConfigurationHeader
            isMobileNavBarOpened={isMobileNavBarOpened}
            setIsMobileNavBarOpened={setIsMobileNavBarOpened}
          />
        </AppShell.Header>
        <AppShell.Navbar p="md">
          <ConfigurationNavBar
            categoryId={categoryId}
            setIsMobileNavBarOpened={setIsMobileNavBarOpened}
          />
        </AppShell.Navbar>
        <AppShell.Main>
        <Container size="lg">
          {!configVariables ? (
            <CenterLoader />
          ) : (
            <>
              <Stack>
                {!isEditingAllowed() && (
                  <Alert
                    mb={"lg"}
                    variant="light"
                    color="primary"
                    title={t("admin.config.config-file-warning.title")}
                    icon={<TbInfoCircle />}
                  >
                    <FormattedMessage id="admin.config.config-file-warning.description" />
                  </Alert>
                )}
                <Title mb="md" order={3}>
                  {t("admin.config.category." + categoryId)}
                </Title>
                {configVariables.map((configVariable) => (
                  <Group key={configVariable.key} justify="space-between">
                    <Stack
                      style={{ maxWidth: isMobile ? "100%" : "40%" }}
                      gap={0}
                    >
                      <Title order={6}>
                        <FormattedMessage
                          id={`admin.config.${camelToKebab(
                            configVariable.key,
                          )}`}
                        />
                        {configVariable.experimental && <Badge color="yellow" size="sm" variant="outline" style={{ marginLeft: "5px" }}>Beta</Badge>}
                      </Title>

                      <Text
                        sx={{
                          whiteSpace: "pre-line",
                        }}
                        c="dimmed"
                        size="sm"
                        mb="xs"
                      >
                        <FormattedMessage
                          id={`admin.config.${camelToKebab(
                            configVariable.key,
                          )}.description`}
                          values={{ br: <br /> }}
                        />
                      </Text>
                    </Stack>
                    <Stack></Stack>
                    <Box style={{ width: isMobile ? "100%" : "50%" }}>
                      <AdminConfigInput
                        key={configVariable.key}
                        configVariable={configVariable}
                        updateConfigVariable={updateConfigVariable}
                      />
                    </Box>
                  </Group>
                ))}
                {categoryId == "general" && (
                  <LogoConfigInput logo={logo} setLogo={setLogo} />
                )}
              </Stack>
              <Group mt="lg" justify="flex-end">
                {categoryId == "smtp" && (
                  <TestEmailButton
                    configVariablesChanged={updatedConfigVariables.length != 0}
                    saveConfigVariables={saveConfigVariables}
                  />
                )}
                <Button onClick={saveConfigVariables}>
                  <FormattedMessage id="common.button.save" />
                </Button>
              </Group>
            </>
          )}
        </Container>
        </AppShell.Main>
      </AppShell>
    </>
  );
}
