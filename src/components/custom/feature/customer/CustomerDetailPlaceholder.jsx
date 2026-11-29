import { getTranslations } from "next-intl/server";

export default async function CustomerDetailPlaceholder({ customerId }) {
  const t = await getTranslations("customers");

  return <p>{t("detailPlaceholder", { id: customerId })}</p>;
}
