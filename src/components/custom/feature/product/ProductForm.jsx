"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { ArrowLeft, ImagePlus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Link, useRouter } from "@/lib/i18n/navigation";
import ConfirmButton from "@/components/custom/shared/ConfirmButton";
import { getProductSchema } from "@/lib/schema";
import {
  createProduct,
  deleteProduct,
  getProduct,
  updateProduct,
  uploadProductImage,
} from "@/lib/api/product";
import { PRODUCT_FALLBACK_IMAGE, getProductImageUrl } from "@/lib/helper";

const INPUT_CLASS =
  "w-full rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-ring focus:bg-surface placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60";

const LABEL_CLASS =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground";

export default function ProductForm({ productId, basePath, isAdmin = false }) {
  const t = useTranslations("products");
  const router = useRouter();
  const isEdit = Boolean(productId);

  const [loadingProduct, setLoadingProduct] = useState(isEdit);
  const [loadError, setLoadError] = useState("");
  const [sourceProductId, setSourceProductId] = useState(null);
  const [existingImageUrl, setExistingImageUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const isDerivedProduct = isEdit && sourceProductId != null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(getProductSchema(isEdit)),
    defaultValues: {
      productName: "",
      barCode: "",
      sellPrice: "",
      buyPrice: "",
      quantity: "",
      selledQuantity: 0,
    },
  });

  useEffect(() => {
    if (!isEdit) return;
    let active = true;

    async function loadProduct() {
      setLoadingProduct(true);
      setLoadError("");
      try {
        const res = await getProduct(productId);
        if (!active) return;
        const product = res?.product ?? res?.data ?? res;
        const srcId = product?.sourceProductId ?? product?.source_product_id ?? null;
        const imgUrl = product?.imageUrl ?? product?.image_url ?? product?.image ?? "";

        setSourceProductId(srcId);
        setExistingImageUrl(imgUrl);

        reset({
          productName: product?.productName ?? product?.name ?? "",
          barCode: product?.barCode ?? product?.barcode ?? "",
          sellPrice: product?.sellPrice ?? product?.price ?? "",
          buyPrice: product?.buyPrice ?? "",
          quantity: product?.quantity ?? product?.stock ?? "",
          selledQuantity: product?.selledQuantity ?? 0,
        });
      } catch (err) {
        if (!active) return;
        setLoadError(err?.response?.data?.message || t("form.loadError"));
      } finally {
        if (active) setLoadingProduct(false);
      }
    }

    loadProduct();
    return () => {
      active = false;
    };
  }, [productId, isEdit, reset, t]);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
  };

  const handleConfirmedSubmit = () =>
    new Promise((resolve, reject) => {
      handleSubmit(
        async (values) => {
          try {
            let finalImageUrl = existingImageUrl || undefined;

            if (selectedFile && !isDerivedProduct) {
              const uploadToastId = toast.loading(t("form.uploadingImage"));
              try {
                const uploaded = await uploadProductImage(selectedFile);
                finalImageUrl =
                  uploaded?.imageUrl ??
                  uploaded?.image_url ??
                  finalImageUrl;
                toast.dismiss(uploadToastId);
              } catch (uploadErr) {
                toast.dismiss(uploadToastId);
                throw uploadErr;
              }
            }

            // Always send the whole product info in the body
            const payload = {
              productName: values.productName.trim(),
              barCode: values.barCode.trim().toUpperCase(),
              sellPrice: Number(values.sellPrice),
              buyPrice: Number(values.buyPrice),
              quantity: Number(values.quantity),
              ...(isEdit
                ? { selledQuantity: Number(values.selledQuantity ?? 0) }
                : {}),
              ...(finalImageUrl ? { imageUrl: finalImageUrl } : {}),
            };

            if (isEdit) {
              await updateProduct(productId, payload);
            } else {
              await createProduct(payload);
            }

            router.push(basePath);
            router.refresh();
            resolve();
          } catch (err) {
            const message =
              err?.response?.data?.detail ||
              err?.response?.data?.message ||
              err?.message;
            reject(message ? new Error(message) : err);
          }
        },
        () => {
          reject(new Error(t("errors.validationFailed")));
        }
      )();
    });

  const handleConfirmedDelete = async () => {
    if (!productId) return;
    await deleteProduct(productId);
    router.push(basePath);
    router.refresh();
  };

  const renderFieldError = (field) => {
    const messageKey = errors[field]?.message;
    if (!messageKey) return null;
    return <p className="mt-1 text-xs text-danger">{t(`errors.${messageKey}`)}</p>;
  };

  const displayImageSrc = previewUrl || getProductImageUrl(existingImageUrl);

  return (
    <main data-is-admin={isAdmin} className="flex flex-1 flex-col items-center p-6 w-full">
      <div className="w-full max-w-2xl flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href={basePath}
              className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
            >
              <ArrowLeft size={16} className="rtl:rotate-180" />
              {t("form.back")}
            </Link>
            <h1 className="text-2xl font-bold text-foreground">
              {isEdit ? t("form.editTitle") : t("form.addTitle")}
            </h1>
          </div>

          {isEdit && (
            <ConfirmButton
              type="button"
              variant="danger"
              title={t("deleteTitle")}
              description={t("deleteDescription")}
              confirmLabel={t("delete")}
              disabled={loadingProduct || isSubmitting}
              onConfirm={handleConfirmedDelete}
              className="rounded-xl bg-danger px-4 py-2.5 text-sm font-semibold text-secondary-foreground hover:opacity-90"
            >
              <Trash2 size={16} />
              {t("delete")}
            </ConfirmButton>
          )}
        </div>

        {loadingProduct ? (
          <p className="text-sm text-muted-foreground">{t("form.loadingProduct")}</p>
        ) : loadError ? (
          <div className="rounded-xl border border-danger/30 bg-danger-surface px-4 py-3 text-sm text-danger">
            {loadError}
          </div>
        ) : (
          <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
            {isDerivedProduct && (
              <div className="mb-4 rounded-xl border border-warning/30 bg-surface-muted px-4 py-3 text-xs font-medium text-warning">
                {t("form.derivedNotice")}
              </div>
            )}

            <form onSubmit={(event) => event.preventDefault()} className="space-y-4">
              {/* Image Picker & Preview */}
              <div>
                <span className={LABEL_CLASS}>{t("form.imageLabel")}</span>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-muted">
                    <img
                      src={displayImageSrc}
                      alt={t("form.imageLabel")}
                      onError={(e) => {
                        if (!e.currentTarget.src.endsWith(PRODUCT_FALLBACK_IMAGE)) {
                          e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                        }
                      }}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <label
                    htmlFor="product-image-input"
                    className={`inline-flex items-center gap-2 rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-xs font-semibold text-foreground transition-colors ${
                      isSubmitting || isDerivedProduct
                        ? "cursor-not-allowed opacity-60"
                        : "cursor-pointer hover:bg-surface"
                    }`}
                  >
                    <ImagePlus size={16} />
                    {existingImageUrl || selectedFile
                      ? t("form.changeImage")
                      : t("form.chooseImage")}
                  </label>
                  <input
                    id="product-image-input"
                    type="file"
                    accept="image/*"
                    disabled={isSubmitting || isDerivedProduct}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="product-name" className={LABEL_CLASS}>
                  {t("form.productNameLabel")}
                </label>
                <input
                  id="product-name"
                  type="text"
                  placeholder={t("form.productNamePlaceholder")}
                  disabled={isSubmitting || isDerivedProduct}
                  className={INPUT_CLASS}
                  {...register("productName")}
                />
                {renderFieldError("productName")}
              </div>

              <div>
                <label htmlFor="product-barcode" className={LABEL_CLASS}>
                  {t("form.barCodeLabel")}
                </label>
                <input
                  id="product-barcode"
                  type="text"
                  placeholder={t("form.barCodePlaceholder")}
                  disabled={isSubmitting}
                  className={`${INPUT_CLASS} uppercase`}
                  {...register("barCode")}
                />
                {renderFieldError("barCode")}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="sell-price" className={LABEL_CLASS}>
                    {t("form.sellPriceLabel")}
                  </label>
                  <input
                    id="sell-price"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder={t("form.sellPricePlaceholder")}
                    disabled={isSubmitting}
                    className={INPUT_CLASS}
                    {...register("sellPrice")}
                  />
                  {renderFieldError("sellPrice")}
                </div>

                <div>
                  <label htmlFor="buy-price" className={LABEL_CLASS}>
                    {t("form.buyPriceLabel")}
                  </label>
                  <input
                    id="buy-price"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder={t("form.buyPricePlaceholder")}
                    disabled={isSubmitting}
                    className={INPUT_CLASS}
                    {...register("buyPrice")}
                  />
                  {renderFieldError("buyPrice")}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="product-quantity" className={LABEL_CLASS}>
                    {t("form.quantityLabel")}
                  </label>
                  <input
                    id="product-quantity"
                    type="number"
                    step="1"
                    min="0"
                    placeholder={t("form.quantityPlaceholder")}
                    disabled={isSubmitting || isDerivedProduct}
                    className={INPUT_CLASS}
                    {...register("quantity")}
                  />
                  {renderFieldError("quantity")}
                </div>

                {isEdit && (
                  <div>
                    <label htmlFor="product-selled-quantity" className={LABEL_CLASS}>
                      {t("form.selledQuantityLabel")}
                    </label>
                    <input
                      id="product-selled-quantity"
                      type="number"
                      step="1"
                      min="0"
                      placeholder={t("form.selledQuantityPlaceholder")}
                      disabled={isSubmitting || isDerivedProduct}
                      className={INPUT_CLASS}
                      {...register("selledQuantity")}
                    />
                    {renderFieldError("selledQuantity")}
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end">
                <ConfirmButton
                  type="button"
                  variant="primary"
                  title={
                    isEdit ? t("form.editConfirmTitle") : t("form.createConfirmTitle")
                  }
                  description={
                    isEdit
                      ? t("form.editConfirmDescription")
                      : t("form.createConfirmDescription")
                  }
                  confirmLabel={isEdit ? t("form.saveEdit") : t("form.saveCreate")}
                  disabled={isSubmitting}
                  onConfirm={handleConfirmedSubmit}
                  className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                  <Save size={16} />
                  {isEdit ? t("form.saveEdit") : t("form.saveCreate")}
                </ConfirmButton>
              </div>
            </form>
          </section>
        )}
      </div>
    </main>
  );
}
