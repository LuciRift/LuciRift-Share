import { NotificationData, showNotification } from "@mantine/notifications";
import { TbAlertTriangle, TbCheck } from "react-icons/tb";
import { FormattedMessage } from "react-intl";

/**
 * Toasts carry an icon as well as a colour, so success and failure are not
 * distinguished by hue alone, and a title as well as the message so the kind
 * of notification is announced before its contents.
 */
const error = (message: string, config?: Omit<NotificationData, "message">) =>
  showNotification({
    icon: <TbAlertTriangle />,
    color: "red",
    radius: "md",
    withBorder: true,
    title: <FormattedMessage id="common.error" />,
    message: message,

    autoClose: 8000,

    ...config,
  });

const axiosError = (axiosError: any) =>
  error(axiosError?.response?.data?.message ?? "An unknown error occurred");

const success = (
  message: string,
  config?: Omit<NotificationData, "message">,
) =>
  showNotification({
    icon: <TbCheck />,
    color: "green",
    radius: "md",
    withBorder: true,
    title: <FormattedMessage id="common.success" />,
    message: message,
    autoClose: 4000,
    ...config,
  });

const toast = {
  error,
  success,
  axiosError,
};
export default toast;
