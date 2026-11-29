import { getTranslations } from "next-intl/server";

export default async function CustomerFormPlaceholder({ customerId }) {
  const t = await getTranslations("customers");

  return <p>{customerId ? t("editPlaceholder", { id: customerId }) : t("addPlaceholder")}</p>;
}
