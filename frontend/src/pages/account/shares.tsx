import { ActionIcon, Badge, Button, Group, Text, Tooltip } from "@mantine/core";
import { useClipboard } from "@mantine/hooks";
import { useModals } from "@mantine/modals";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import Link from "next/link";
import {
  TbAlertTriangle,
  TbEdit,
  TbInfoCircle,
  TbInfinity,
  TbLink,
  TbLock,
  TbLinkOff,
  TbTrash,
} from "react-icons/tb";
import { FormattedMessage } from "react-intl";
import Meta from "../../components/Meta";
import showShareInformationsModal from "../../components/account/showShareInformationsModal";
import showShareLinkModal from "../../components/account/showShareLinkModal";
import CenterLoader from "../../components/core/CenterLoader";
import DataTable, { type DataColumn } from "../../components/core/DataTable";
import EmptyState from "../../components/core/EmptyState";
import PageHeader from "../../components/core/PageHeader";
import useConfig from "../../hooks/config.hook";
import useTranslate from "../../hooks/useTranslate.hook";
import shareService from "../../services/share.service";
import { MyShare } from "../../types/share.type";
import toast from "../../utils/toast.util";

const MyShares = () => {
  const modals = useModals();
  const clipboard = useClipboard();
  const config = useConfig();
  const t = useTranslate();
  const queryClient = useQueryClient();

  const {
    data: shares,
    isLoading,
    isError,
    refetch,
  } = useQuery<MyShare[]>({
    queryKey: ["myShares"],
    queryFn: shareService.getMyShares,
  });

  const deleteShareMutation = useMutation({
    mutationFn: (shareId: string) => shareService.remove(shareId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myShares"] });
      toast.success(t("account.shares.notify.deleted-success"));
    },
    onError: () => {
      toast.error(t("account.shares.notify.delete-fail"));
    },
  });

  const copyShareLink = (shareId: string) => {
    if (window.isSecureContext) {
      clipboard.copy(`${config.get("general.appUrl")}/s/${shareId}`);
      toast.success(t("common.notify.copied-link"));
    } else {
      showShareLinkModal(modals, shareId);
    }
  };

  if (isError) {
    return (
      <EmptyState
        icon={<TbAlertTriangle size={34} />}
        title={t("error.description")}
        description={t("error.msg.default")}
        action={
          <Button onClick={() => refetch()} variant="light">
            <FormattedMessage id="common.button.retry" />
          </Button>
        }
      />
    );
  }

  const columns: DataColumn<MyShare>[] = [
    {
      key: "id",
      label: t("account.shares.table.id"),
      labelText: t("account.shares.table.id"),
      primary: true,
      render: (share) => (
        // Wrapping is deliberate: on a phone the share ID already takes two
        // lines, and holding the badge on the same line ellipsed it to
        // "Password protect...".
        <Group gap="xs">
          <Text size="sm" fw={600} className="lr-figure lr-break-token">
            {share.id}
          </Text>
          {share.security.passwordProtected && (
            /*
              This was a bare orange padlock glyph with a title attribute -
              a state signalled by colour and a hover tooltip only. A badge
              says it in words.
            */
            <Badge
              size="sm"
              variant="light"
              color="lucirift"
              leftSection={<TbLock size={11} />}
            >
              {t("account.shares.table.password-protected")}
            </Badge>
          )}
        </Group>
      ),
    },
    {
      key: "name",
      label: t("account.shares.table.name"),
      labelText: t("account.shares.table.name"),
      render: (share) =>
        share.name ? <Text size="sm">{share.name}</Text> : null,
    },
    {
      key: "views",
      label: t("account.shares.table.visitors"),
      labelText: t("account.shares.table.visitors"),
      align: "right",
      nowrap: true,
      render: (share) => (
        <Text size="sm" className="lr-figure">
          {share.security.maxViews ? (
            <FormattedMessage
              id="account.shares.table.visitor-count"
              values={{
                count: share.views,
                max: share.security.maxViews,
              }}
            />
          ) : (
            share.views
          )}
        </Text>
      ),
    },
    {
      key: "expiration",
      label: t("account.shares.table.expiresAt"),
      labelText: t("account.shares.table.expiresAt"),
      nowrap: true,
      render: (share) =>
        moment(share.expiration).unix() === 0 ? (
          <Badge
            size="sm"
            variant="light"
            color="gray"
            leftSection={<TbInfinity size={11} />}
          >
            <FormattedMessage id="account.shares.table.expiry-never" />
          </Badge>
        ) : (
          <Tooltip label={moment(share.expiration).format("LLL")}>
            <Text size="sm" c="dimmed">
              {moment(share.expiration).fromNow()}
            </Text>
          </Tooltip>
        ),
    },
  ];

  return (
    <>
      <Meta title={t("account.shares.title")} />

      <PageHeader
        title={<FormattedMessage id="account.shares.title" />}
        description={<FormattedMessage id="account.shares.description" />}
        actions={
          <Button component={Link} href="/upload">
            <FormattedMessage id="account.shares.button.create" />
          </Button>
        }
      />

      {isLoading || !shares ? (
        <CenterLoader label={t("account.shares.title")} />
      ) : (
        <DataTable<MyShare>
          columns={columns}
          rows={shares}
          rowKey={(share) => share.id}
          actionsLabel={t("common.table.actions")}
          empty={
            <EmptyState
              icon={<TbLinkOff size={34} />}
              title={t("account.shares.title.empty")}
              description={t("account.shares.description.empty")}
              action={
                <Button component={Link} href="/upload">
                  <FormattedMessage id="account.shares.button.create" />
                </Button>
              }
            />
          }
          actions={(share) => (
            <>
              {/*
                These four controls were icon-only ActionIcons with no
                aria-label at all, so each announced as an unnamed button -
                four identical "button" stops per row. The share/FileList
                already labelled its actions; the pattern just was not
                applied here.
              */}
              <Tooltip
                label={t("account.shares.table.edit", { share: share.id })}
              >
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  component={Link}
                  href={`/share/${share.id}/edit`}
                  aria-label={t("account.shares.table.edit", {
                    share: share.id,
                  })}
                >
                  <TbEdit size={17} />
                </ActionIcon>
              </Tooltip>

              <Tooltip
                label={t("account.shares.table.info", { share: share.id })}
              >
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  aria-label={t("account.shares.table.info", {
                    share: share.id,
                  })}
                  onClick={() =>
                    showShareInformationsModal(
                      modals,
                      share,
                      parseInt(config.get("share.maxSize")),
                    )
                  }
                >
                  <TbInfoCircle size={17} />
                </ActionIcon>
              </Tooltip>

              <Tooltip
                label={t("account.shares.table.copy", { share: share.id })}
              >
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  aria-label={t("account.shares.table.copy", {
                    share: share.id,
                  })}
                  onClick={() => copyShareLink(share.id)}
                >
                  <TbLink size={17} />
                </ActionIcon>
              </Tooltip>

              <Tooltip
                label={t("account.shares.table.delete", { share: share.id })}
              >
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  className="lr-action-danger"
                  aria-label={t("account.shares.table.delete", {
                    share: share.id,
                  })}
                  onClick={() => {
                    modals.openConfirmModal({
                      title: t("account.shares.modal.delete.title", {
                        share: share.id,
                      }),
                      children: (
                        <Text size="sm">
                          <FormattedMessage id="account.shares.modal.delete.description" />
                        </Text>
                      ),
                      confirmProps: { color: "red" },
                      labels: {
                        confirm: t("common.button.delete"),
                        cancel: t("common.button.cancel"),
                      },
                      onConfirm: () => deleteShareMutation.mutate(share.id),
                    });
                  }}
                >
                  <TbTrash size={17} />
                </ActionIcon>
              </Tooltip>
            </>
          )}
        />
      )}
    </>
  );
};

export default MyShares;
