import { getTranslations } from "next-intl/server";

export default async function ProductDetailPlaceholder({ productId }) {
  const t = await getTranslations("products");

  return <p>{t("detailPlaceholder", { id: productId })}</p>;
}
