import { Badge, Group, Skeleton, Stack } from "@mantine/core";
import { useModals } from "@mantine/modals";
import { GetServerSidePropsContext } from "next";
import { useEffect } from "react";
import { FormattedMessage } from "react-intl";
import { useQuery } from "@tanstack/react-query";
import Meta from "../../../components/Meta";
import DownloadAllButton from "../../../components/share/DownloadAllButton";
import FileList from "../../../components/share/FileList";
import showEnterPasswordModal from "../../../components/share/showEnterPasswordModal";
import showErrorModal from "../../../components/share/showErrorModal";
import useTranslate from "../../../hooks/useTranslate.hook";
import shareService from "../../../services/share.service";
import { Share as ShareType } from "../../../types/share.type";
import toast from "../../../utils/toast.util";
import { byteToHumanSizeString } from "../../../utils/fileSize.util";
import { AxiosError } from "axios";
import { TbClockHour4, TbFiles, TbLock } from "react-icons/tb";
import moment from "moment";
import PageHeader from "../../../components/core/PageHeader";
import StatPill from "../../../components/core/StatPill";

export function getServerSideProps(context: GetServerSidePropsContext) {
  return {
    props: { shareId: context.params!.shareId },
  };
}

const Share = ({ shareId }: { shareId: string }) => {
  const modals = useModals();
  const {
    data: share,
    error,
    refetch,
    isLoading,
  } = useQuery<ShareType>({
    queryKey: ["share", shareId],
    retry: false,
    queryFn: () => shareService.get(shareId),
  });

  const t = useTranslate();

  const totalSize =
    share?.files?.reduce(
      (total: number, file: { size: string }) => total + parseInt(file.size),
      0,
    ) || 0;

  /* The backend sends a zero unix timestamp for "never expires". */
  const hasExpiry = !!share && moment(share.expiration).unix() !== 0;

  const getShareToken = async (password?: string) => {
    await shareService
      .getShareToken(shareId, password)
      .then(() => {
        modals.closeAll();
        refetch();
      })
      .catch((e) => {
        const { error } = e.response.data;
        if (error == "share_max_views_exceeded") {
          showErrorModal(
            modals,
            t("share.error.visitor-limit-exceeded.title"),
            t("share.error.visitor-limit-exceeded.description"),
            "go-home",
          );
        } else if (error == "share_password_required") {
          showEnterPasswordModal(modals, getShareToken);
        } else {
          toast.axiosError(e);
        }
      });
  };

  useEffect(() => {
    if (!(error instanceof AxiosError) || !error.response) {
      return;
    }

    const { data: errorData, status: errorStatus } = error.response;
    if (errorStatus == 404) {
      if (errorData.error == "share_removed") {
        showErrorModal(
          modals,
          t("share.error.removed.title"),
          errorData.message,
          "go-home",
        );
      } else {
        showErrorModal(
          modals,
          t("share.error.not-found.title"),
          t("share.error.not-found.description"),
          "go-home",
        );
      }
    } else if (errorData.error == "share_password_required") {
      showEnterPasswordModal(modals, getShareToken);
    } else if (errorData.error == "private_share") {
      showErrorModal(
        modals,
        t("share.error.access-denied.title"),
        t("share.error.access-denied.description"),
        "go-home",
      );
    } else if (errorData.error == "share_token_required") {
      getShareToken();
    } else {
      showErrorModal(
        modals,
        t("common.error"),
        t("common.error.unknown"),
        "go-home",
      );
    }
  }, [error]);

  return (
    <>
      <Meta
        title={t("share.title", { shareId: share?.name || shareId })}
        description={t("share.description")}
      />

      {/*
        The receive header. Previously a title and one dimmed sentence; the
        recipient now gets the figures as separate pills plus explicit badges
        for the conditions that affect them - a password, or a share that will
        expire - none of which were surfaced before.
      */}
      <PageHeader
        title={
          isLoading ? (
            <Skeleton height={30} width={240} />
          ) : (
            share?.name || share?.id
          )
        }
        description={share?.description}
        actions={
          share?.files.length > 1 ? (
            <DownloadAllButton shareId={shareId} />
          ) : undefined
        }
      />

      <Stack gap="sm" mb="lg">
        <Group gap="xs" wrap="wrap">
          {isLoading ? (
            <Skeleton height={26} width={200} radius="xl" />
          ) : (
            <>
              <StatPill
                icon={<TbFiles size={13} />}
                value={
                  <FormattedMessage
                    id="share.fileCount"
                    values={{
                      count: share?.files?.length || 0,
                      size: byteToHumanSizeString(totalSize),
                    }}
                  />
                }
              />

              {hasExpiry && (
                <StatPill
                  icon={<TbClockHour4 size={13} />}
                  value={moment(share!.expiration).fromNow()}
                  label={t("share.info.expires")}
                />
              )}
            </>
          )}
        </Group>

        {share?.hasPassword && (
          <Group gap="xs">
            <Badge
              variant="light"
              color="lucirift"
              leftSection={<TbLock size={12} />}
            >
              {t("share.info.password-protected")}
            </Badge>
          </Group>
        )}
      </Stack>

      <FileList
        files={share?.files || []}
        share={share}
        isLoading={isLoading}
      />
    </>
  );
};

export default Share;
