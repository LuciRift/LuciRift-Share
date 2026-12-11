import { Button, PinInput, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import { yupResolver } from "mantine-form-yup-resolver";
import { useRouter } from "next/router";
import { useState } from "react";
import { FormattedMessage } from "react-intl";
import * as yup from "yup";
import useTranslate from "../../hooks/useTranslate.hook";
import useUser from "../../hooks/user.hook";
import authService from "../../services/auth.service";
import { safeRedirectPath } from "../../utils/router.util";
import toast from "../../utils/toast.util";
import AuthShell from "./AuthShell";

function TotpForm({ redirectPath }: { redirectPath: string }) {
  const t = useTranslate();
  const router = useRouter();
  const { refreshUser } = useUser();

  const [loading, setLoading] = useState(false);

  const validationSchema = yup.object().shape({
    code: yup
      .string()
      .min(6, t("common.error.too-short", { length: 6 }))
      .required(t("common.error.field-required")),
  });

  const form = useForm({
    initialValues: {
      code: "",
    },
    validate: yupResolver(validationSchema),
  });

  const onSubmit = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await authService.signInTotp(
        form.values.code,
        router.query.loginToken as string,
      );
      await refreshUser();
      await router.replace(safeRedirectPath(redirectPath));
    } catch (e) {
      toast.axiosError(e);
      form.setFieldError("code", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={<FormattedMessage id="totp.title" />}
      description={<FormattedMessage id="totp.description" />}
    >
      <form onSubmit={form.onSubmit(onSubmit)}>
        <Stack align="center" gap="lg">
          <PinInput
            length={6}
            size="md"
            oneTimeCode
            aria-label={t("totp.input.code")}
            autoFocus={true}
            onComplete={onSubmit}
            {...form.getInputProps("code")}
          />
          <Button fullWidth size="md" type="submit" loading={loading}>
            {t("totp.button.signIn")}
          </Button>
        </Stack>
      </form>
    </AuthShell>
  );
}

export default TotpForm;
