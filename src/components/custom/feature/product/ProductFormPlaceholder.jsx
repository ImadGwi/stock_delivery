import { getTranslations } from "next-intl/server";

export default async function ProductFormPlaceholder({ productId }) {
  const t = await getTranslations("products");

  return <p>{productId ? t("editPlaceholder", { id: productId }) : t("addPlaceholder")}</p>;
}
