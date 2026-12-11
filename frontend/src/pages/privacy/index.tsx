import Meta from "../../components/Meta";
import useTranslate from "../../hooks/useTranslate.hook";
import { FormattedMessage } from "react-intl";
import useConfig from "../../hooks/config.hook";
import MarkdownContent from "../../components/core/MarkdownContent";
import PageHeader from "../../components/core/PageHeader";

const PrivacyPolicy = () => {
  const t = useTranslate();
  const config = useConfig();

  return (
    <>
      <Meta title={t("privacy.title")} />
      <PageHeader title={<FormattedMessage id="privacy.title" />} />
      <MarkdownContent>{config.get("legal.privacyPolicyText")}</MarkdownContent>
    </>
  );
};

export default PrivacyPolicy;
