import { Button, Center, Group, Stack, Text, ThemeIcon } from "@mantine/core";
import { TbCircleCheck, TbClockHour4, TbInfinity } from "react-icons/tb";
import { useModals } from "@mantine/modals";
import { ModalsContextProps } from "../../../types/mantine.type";
import moment from "moment";
import { useRouter } from "next/router";
import { FormattedMessage } from "react-intl";
import useTranslate, {
  translateOutsideContext,
} from "../../../hooks/useTranslate.hook";
import { CompletedShare } from "../../../types/share.type";
import CopyTextField from "../CopyTextField";
import StatPill from "../../core/StatPill";
import useConfig from "../../../hooks/config.hook";

const showCompletedUploadModal = (
  modals: ModalsContextProps,
  share: CompletedShare,
) => {
  const t = translateOutsideContext();
  return modals.openModal({
    closeOnClickOutside: false,
    withCloseButton: false,
    closeOnEscape: false,
    title: t("upload.modal.completed.share-ready"),
    children: <Body share={share} />,
  });
};

const Body = ({ share }: { share: CompletedShare }) => {
  const modals = useModals();
  const router = useRouter();
  const t = useTranslate();

  const isReverseShare = !!router.query["reverseShareToken"];

  const config = useConfig();
  const link = `${config.get("general.appUrl")}/s/${share.id}`;

  const neverExpires = moment(share.expiration).unix() === 0;

  return (
    <Stack align="stretch" gap="md">
      {/*
        The end of the upload is the one moment in the product worth marking.
        It was a copy field, two lines of grey text and a button; the tick and
        the heading give the flow a visible conclusion.
      */}
      <Center>
        <ThemeIcon
          size={64}
          radius="xl"
          variant="light"
          color="green"
          aria-hidden="true"
        >
          <TbCircleCheck size={34} />
        </ThemeIcon>
      </Center>

      <Text ta="center" c="dimmed" size="sm">
        {t("upload.modal.completed.description")}
      </Text>

      <CopyTextField link={link} />

      <Group justify="center" gap="xs">
        <StatPill
          icon={
            neverExpires ? <TbInfinity size={13} /> : <TbClockHour4 size={13} />
          }
          value={
            /* A zero unix timestamp is the backend's "never expires". */
            neverExpires
              ? t("upload.modal.completed.never-expires")
              : t("upload.modal.completed.expires-on", {
                  expiration: moment(share.expiration).format("LLL"),
                })
          }
        />
      </Group>

      {share.notifyReverseShareCreator === true && (
        <Text size="sm" c="dimmed" ta="center">
          {t("upload.modal.completed.notified-reverse-share-creator")}
        </Text>
      )}

      <Button
        size="md"
        mt="xs"
        onClick={() => {
          modals.closeAll();
          if (isReverseShare) {
            router.push("/");
          } else {
            router.push("/upload");
          }
        }}
      >
        <FormattedMessage id="common.button.done" />
      </Button>
    </Stack>
  );
};

export default showCompletedUploadModal;
