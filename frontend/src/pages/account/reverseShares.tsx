import {
  Accordion,
  ActionIcon,
  Anchor,
  Badge,
  Button,
  Group,
  Text,
  ThemeIcon,
  Tooltip,
} from "@mantine/core";
import { useClipboard } from "@mantine/hooks";
import { useModals } from "@mantine/modals";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import {
  TbAlertTriangle,
  TbArrowLoopLeft,
  TbInfoCircle,
  TbInfinity,
  TbLink,
  TbLock,
  TbPlus,
  TbTrash,
  TbWorldCheck,
  TbWorldOff,
} from "react-icons/tb";
import { FormattedMessage } from "react-intl";
import Meta from "../../components/Meta";
import showReverseShareLinkModal from "../../components/account/showReverseShareLinkModal";
import showShareLinkModal from "../../components/account/showShareLinkModal";
import CenterLoader from "../../components/core/CenterLoader";
import DataTable, { type DataColumn } from "../../components/core/DataTable";
import EmptyState from "../../components/core/EmptyState";
import PageHeader from "../../components/core/PageHeader";
import showCreateReverseShareModal from "../../components/share/modals/showCreateReverseShareModal";
import useConfig from "../../hooks/config.hook";
import useTranslate from "../../hooks/useTranslate.hook";
import shareService from "../../services/share.service";
import { MyReverseShare } from "../../types/share.type";
import { byteToHumanSizeString } from "../../utils/fileSize.util";
import toast from "../../utils/toast.util";

const MyReverseShares = () => {
  const modals = useModals();
  const clipboard = useClipboard();
  const t = useTranslate();
  const queryClient = useQueryClient();
  const config = useConfig();

  const {
    data: reverseShares,
    isLoading,
    isError,
    refetch,
  } = useQuery<MyReverseShare[]>({
    queryKey: ["myReverseShares"],
    queryFn: shareService.getMyReverseShares,
  });

  const deleteReverseShareMutation = useMutation({
    mutationFn: (reverseShare: string) =>
      shareService.removeReverseShare(reverseShare),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myReverseShares"] });
      toast.success(t("account.shares.notify.deleted-success"));
    },
    onError: () => {
      toast.error(t("account.shares.notify.delete-fail"));
    },
  });

  if (isError) {
    return (
      <EmptyState
        icon={<TbAlertTriangle size={34} />}
        title={t("error.description")}
        description={t("error.msg.default")}
        action={
          <Button onClick={() => refetch()}>
            <FormattedMessage id="common.button.retry" />
          </Button>
        }
      />
    );
  }

  const createButton = (
    <Button
      onClick={() =>
        showCreateReverseShareModal(
          modals,
          config.get("smtp.enabled"),
          config.get("share.maxExpiration"),
          refetch,
        )
      }
      leftSection={<TbPlus size={18} />}
    >
      <FormattedMessage id="common.button.create" />
    </Button>
  );

  const columns: DataColumn<MyReverseShare>[] = [
    {
      key: "name",
      label: t("account.shares.table.name"),
      labelText: t("account.shares.table.name"),
      primary: true,
      render: (reverseShare) => (
        <Text size="sm" fw={600} className="lr-break-token">
          {reverseShare.name || (
            <Text component="span" c="dimmed" fw={400}>
              {t("account.reverseShares.table.unnamed")}
            </Text>
          )}
        </Text>
      ),
    },
    {
      key: "shares",
      label: t("account.reverseShares.table.shares"),
      labelText: t("account.reverseShares.table.shares"),
      width: 240,
      render: (reverseShare) =>
        reverseShare.shares.length == 0 ? (
          <Text c="dimmed" size="sm">
            <FormattedMessage id="account.reverseShares.table.no-shares" />
          </Text>
        ) : (
          <Accordion variant="filled">
            <Accordion.Item value="shares" style={{ borderBottom: "none" }}>
              <Accordion.Control p={0}>
                <Text size="sm">
                  {reverseShare.shares.length == 1
                    ? `1 ${t("account.reverseShares.table.count.singular")}`
                    : `${reverseShare.shares.length} ${t(
                        "account.reverseShares.table.count.plural",
                      )}`}
                </Text>
              </Accordion.Control>
              <Accordion.Panel>
                {reverseShare.shares.map((share) => (
                  <Group key={share.id} mb={6} gap="xs" wrap="nowrap">
                    <Anchor
                      href={`${config.get("general.appUrl")}/share/${share.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Text maw={110} truncate size="sm" className="lr-figure">
                        {share.id}
                      </Text>
                    </Anchor>

                    {share.security.passwordProtected && (
                      <Tooltip
                        label={t(
                          "account.reverseShares.table.password-protected",
                        )}
                        withArrow
                      >
                        <ThemeIcon
                          color="orange"
                          variant="light"
                          size="sm"
                          role="img"
                          aria-label={t(
                            "account.reverseShares.table.password-protected",
                          )}
                        >
                          <TbLock size="0.8rem" />
                        </ThemeIcon>
                      </Tooltip>
                    )}

                    <Tooltip
                      label={t("account.shares.table.copy", {
                        share: share.id,
                      })}
                    >
                      <ActionIcon
                        variant="subtle"
                        color="gray"
                        size="md"
                        aria-label={t("account.shares.table.copy", {
                          share: share.id,
                        })}
                        onClick={() => {
                          if (window.isSecureContext) {
                            clipboard.copy(
                              `${config.get("general.appUrl")}/s/${share.id}`,
                            );
                            toast.success(t("common.notify.copied-link"));
                          } else {
                            showShareLinkModal(modals, share.id);
                          }
                        }}
                      >
                        <TbLink size={15} />
                      </ActionIcon>
                    </Tooltip>
                  </Group>
                ))}
              </Accordion.Panel>
            </Accordion.Item>
          </Accordion>
        ),
    },
    {
      key: "publicAccess",
      label: t("account.reverseShares.table.public-access"),
      labelText: t("account.reverseShares.table.public-access"),
      nowrap: true,
      render: (reverseShare) =>
        /*
          Was a bare green or red globe icon - the two states were told apart
          by colour alone. A labelled badge carries the same meaning without
          relying on it.
        */
        reverseShare.publicAccess ? (
          <Badge
            size="sm"
            variant="light"
            color="green"
            leftSection={<TbWorldCheck size={11} />}
          >
            {t("account.reverseShares.table.public")}
          </Badge>
        ) : (
          <Badge
            size="sm"
            variant="light"
            color="gray"
            leftSection={<TbWorldOff size={11} />}
          >
            {t("account.reverseShares.table.private")}
          </Badge>
        ),
    },
    {
      key: "remainingUses",
      label: t("account.reverseShares.table.remaining"),
      labelText: t("account.reverseShares.table.remaining"),
      align: "right",
      nowrap: true,
      render: (reverseShare) => (
        <Text size="sm" className="lr-figure">
          {reverseShare.remainingUses}
        </Text>
      ),
    },
    {
      key: "maxShareSize",
      label: t("account.reverseShares.table.max-size"),
      labelText: t("account.reverseShares.table.max-size"),
      align: "right",
      nowrap: true,
      render: (reverseShare) => (
        <Text size="sm" c="dimmed" className="lr-figure">
          {byteToHumanSizeString(parseInt(reverseShare.maxShareSize))}
        </Text>
      ),
    },
    {
      key: "shareExpiration",
      label: t("account.reverseShares.table.expires"),
      labelText: t("account.reverseShares.table.expires"),
      nowrap: true,
      render: (reverseShare) =>
        moment(reverseShare.shareExpiration).unix() === 0 ? (
          <Badge
            size="sm"
            variant="light"
            color="gray"
            leftSection={<TbInfinity size={11} />}
          >
            <FormattedMessage id="account.shares.table.expiry-never" />
          </Badge>
        ) : (
          <Tooltip label={moment(reverseShare.shareExpiration).format("LLL")}>
            <Text size="sm" c="dimmed">
              {moment(reverseShare.shareExpiration).fromNow()}
            </Text>
          </Tooltip>
        ),
    },
  ];

  return (
    <>
      <Meta title={t("account.reverseShares.title")} />

      <PageHeader
        title={
          <Group gap={6} wrap="nowrap">
            <FormattedMessage id="account.reverseShares.title" />
            <Tooltip
              position="bottom"
              multiline
              w={240}
              label={t("account.reverseShares.description")}
              events={{ hover: true, focus: true, touch: true }}
            >
              <ActionIcon
                variant="subtle"
                color="gray"
                size="sm"
                aria-label={t("account.reverseShares.description")}
              >
                <TbInfoCircle size={16} />
              </ActionIcon>
            </Tooltip>
          </Group>
        }
        actions={createButton}
      />

      {isLoading || !reverseShares ? (
        <CenterLoader label={t("account.reverseShares.title")} />
      ) : (
        <DataTable<MyReverseShare>
          columns={columns}
          rows={reverseShares}
          rowKey={(reverseShare) => reverseShare.id}
          actionsLabel={t("common.table.actions")}
          empty={
            <EmptyState
              icon={<TbArrowLoopLeft size={34} />}
              title={t("account.reverseShares.title.empty")}
              description={t("account.reverseShares.description.empty")}
              action={createButton}
            />
          }
          actions={(reverseShare) => (
            <>
              <Tooltip label={t("account.reverseShares.table.copy")}>
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  aria-label={t("account.reverseShares.table.copy")}
                  onClick={() => {
                    if (window.isSecureContext) {
                      clipboard.copy(
                        `${config.get("general.appUrl")}/upload/${
                          reverseShare.token
                        }`,
                      );
                      toast.success(t("common.notify.copied-link"));
                    } else {
                      showReverseShareLinkModal(modals, reverseShare.token);
                    }
                  }}
                >
                  <TbLink size={17} />
                </ActionIcon>
              </Tooltip>

              <Tooltip label={t("account.reverseShares.table.delete")}>
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  className="lr-action-danger"
                  aria-label={t("account.reverseShares.table.delete")}
                  onClick={() => {
                    modals.openConfirmModal({
                      title: t("account.reverseShares.modal.delete.title"),
                      children: (
                        <Text size="sm">
                          <FormattedMessage id="account.reverseShares.modal.delete.description" />
                        </Text>
                      ),
                      confirmProps: { color: "red" },
                      labels: {
                        confirm: t("common.button.delete"),
                        cancel: t("common.button.cancel"),
                      },
                      onConfirm: () =>
                        deleteReverseShareMutation.mutate(reverseShare.id),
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

export default MyReverseShares;
