import { NextResponse } from "next/server";
import React from "react";
import fs from "fs";
import path from "path";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  pdf,
  Image,
} from "@react-pdf/renderer";
import axios from "axios";
import { EUserRole } from "@/lib/enums";

function getRoleFromToken(token) {
  if (!token || typeof token !== "string") return null;
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    return payload?.role ? String(payload.role).toLowerCase() : null;
  } catch {
    return null;
  }
}

const headerLogoPath = path.join(process.cwd(), "public", "pdf_header.jpg");
let headerLogoSrc = null;

try {
  const logoBuffer = fs.readFileSync(headerLogoPath);
  headerLogoSrc = `data:image/jpeg;base64,${logoBuffer.toString("base64")}`;
} catch {
  headerLogoSrc = null;
}

// Site theme palette (mirrors src/app/globals.css)
const COLORS = {
  primary: "#f2cc8f",
  primaryForeground: "#1f1d1a",
  primaryHover: "#e6b970",
  background: "#fafaf8",
  surface: "#ffffff",
  surfaceMuted: "#f3efe8",
  foreground: "#1f1d1a",
  mutedForeground: "#6b6560",
  border: "#e4ddd2",
};

// Helvetica can't render the narrow/non-breaking spaces produced by fr-FR
// number formatting, so normalize them to regular spaces.
const formatNumber = (n) =>
  Number(n || 0)
    .toLocaleString("fr-FR")
    .replace(/[\u202f\u00a0]/g, " ");

const formatMoney = (n) => `${formatNumber(n)} DZD`;

const styles = StyleSheet.create({
  page: {
    fontSize: 10,
    fontFamily: "Helvetica",
    color: COLORS.foreground,
    backgroundColor: COLORS.surface,
    paddingBottom: 56,
  },

  /* Top accent: primary bar with a short accent segment */
  topBar: {
    flexDirection: "row",
    height: 6,
    width: "100%",
  },
  topBarPrimary: { flex: 1, backgroundColor: COLORS.primary },
  topBarAccent: { width: 90, backgroundColor: COLORS.primaryHover },

  content: {
    paddingHorizontal: 40,
    paddingTop: 28,
  },

  /* Header: logo (no card) on the left, document title on the right */
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 28,
  },
  logo: {
    width: 170,
    height: 52,
    objectFit: "contain",
    objectPosition: "left center",
  },
  brandFallback: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: COLORS.foreground,
  },
  headerRight: {
    alignItems: "flex-end",
  },
  docType: {
    fontSize: 24,
    fontFamily: "Helvetica-Bold",
    color: COLORS.foreground,
    letterSpacing: 2,
  },
  docNumber: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: COLORS.mutedForeground,
    marginTop: 4,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: 22,
  },

  /* Info row */
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 26,
  },
  infoBlock: { flex: 1 },
  infoBlockRight: { flex: 1, alignItems: "flex-end" },
  infoLabel: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: COLORS.mutedForeground,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 5,
  },
  customerName: {
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
    color: COLORS.foreground,
  },
  infoValue: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: COLORS.foreground,
  },

  /* Table */
  tableHeader: {
    flexDirection: "row",
    backgroundColor: COLORS.foreground,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  th: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: COLORS.surface,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  tableRowAlt: { backgroundColor: COLORS.background },
  td: { fontSize: 9.5, color: COLORS.foreground },
  tdMuted: { fontSize: 9.5, color: COLORS.mutedForeground },
  tdBold: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: COLORS.foreground,
  },
  colIndex: { width: 24 },
  colBarcode: { flex: 1.5, paddingRight: 8 },
  colProduct: { flex: 2.5, paddingRight: 8 },
  colQty: { flex: 0.8, textAlign: "right" },
  colPrice: { flex: 1.5, textAlign: "right" },
  colTotal: { flex: 1.6, textAlign: "right" },

  /* Summary */
  summaryWrapper: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 20,
  },
  summaryBox: {
    width: 240,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summarySubRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: COLORS.surfaceMuted,
  },
  summarySubLabel: { fontSize: 9, color: COLORS.mutedForeground },
  summarySubValue: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: COLORS.foreground,
  },
  summaryTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: COLORS.primary,
  },
  summaryLabel: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: COLORS.primaryForeground,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
    color: COLORS.primaryForeground,
  },

  /* Footer (fixed on every page) */
  footer: {
    position: "absolute",
    left: 40,
    right: 40,
    bottom: 22,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: { fontSize: 8, color: COLORS.mutedForeground },
  footerBrand: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: COLORS.foreground,
  },
  paidBadge: {
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    alignSelf: "flex-end",
  },
  paidBadgeText: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
  },
  qrSection: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  qrImage: {
    width: 64,
    height: 64,
    marginRight: 12,
  },
  qrInfo: {
    flex: 1,
  },
  qrTitle: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: COLORS.foreground,
    marginBottom: 3,
  },
  qrUrl: {
    fontSize: 7.5,
    color: COLORS.mutedForeground,
  },
});

function InvoicePDF({ invoice, lookupUrl = "" }) {
  const items = Array.isArray(invoice?.items) ? invoice.items : [];
  const totalQuantity = items.reduce(
    (sum, it) => sum + (Number(it?.quantity) || 0),
    0
  );
  const totalPrice =
    invoice?.totalPrice ??
    items.reduce(
      (sum, it) =>
        sum +
        (Number(it?.quantity) || 0) *
        (Number(it?.unitPrice ?? it?.sellPrice) || 0),
      0
    );

  const createdAt = invoice?.createdAt
    ? new Date(invoice.createdAt).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
    : "—";

  const customer =
    invoice?.name ??
    invoice?.customerName ??
    invoice?.customer?.name ??
    "—";
  // Keep internal id strictly private — display publicId only
  const publicId = invoice?.publicId ?? invoice?.public_id ?? "—";
  const location = invoice?.location ?? invoice?.wilaya ?? null;
  const phone = invoice?.phone ?? null;
  const deliveryCompanyName =
    invoice?.deliveryCompanyName ?? invoice?.deliveryCompany?.name ?? null;
  const isPaid = Boolean(invoice?.isPaid);
  const qrSrc = lookupUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
      lookupUrl
    )}`
    : null;

  return (
    <Document title={`Facture ${publicId}`} author="Robesi Delivery">
      <Page size="A4" style={styles.page}>
        {/* <View style={styles.topBar} fixed>
          <View style={styles.topBarPrimary} />
          <View style={styles.topBarAccent} />
        </View> */}

        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            {headerLogoSrc ? (
              <Image src={headerLogoSrc} style={styles.logo} />
            ) : (
              <Text style={styles.brandFallback}>Robesi Delivery</Text>
            )}

            <View style={styles.headerRight}>
              <Text style={styles.docType}>FACTURE</Text>
              <Text style={styles.docNumber}>
                N° {publicId}
              </Text>
              <View
                style={[
                  styles.paidBadge,
                  { backgroundColor: isPaid ? "#dcfce7" : "#fef2f2" },
                ]}
              >
                <Text
                  style={[
                    styles.paidBadgeText,
                    { color: isPaid ? "#16a34a" : "#dc2626" },
                  ]}
                >
                  {isPaid ? "PAYÉE" : "NON PAYÉE"}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Info */}
          <View style={styles.infoRow}>
            <View style={styles.infoBlock}>
              <Text style={styles.infoLabel}>Facturé à</Text>
              <Text style={styles.customerName}>{customer}</Text>
              {location && <Text style={styles.infoValue}>{location}</Text>}
              {phone && <Text style={styles.infoValue}>{phone}</Text>}
              {deliveryCompanyName && (
                <Text style={styles.infoValue}>Livraison: {deliveryCompanyName}</Text>
              )}
            </View>
            <View style={styles.infoBlockRight}>
              <Text style={styles.infoLabel}>Date d&apos;émission</Text>
              <Text style={styles.infoValue}>{createdAt}</Text>
            </View>
          </View>

          {/* Table */}
          <View>
            <View style={styles.tableHeader} fixed>
              <Text style={[styles.th, styles.colIndex]}>#</Text>
              <Text style={[styles.th, styles.colBarcode]}>Code-barres</Text>
              <Text style={[styles.th, styles.colProduct]}>Produit</Text>
              <Text style={[styles.th, styles.colQty]}>Qté</Text>
              <Text style={[styles.th, styles.colPrice]}>Prix unit.</Text>
              <Text style={[styles.th, styles.colTotal]}>Sous-total</Text>
            </View>

            {items.map((item, idx) => {
              const qty = Number(item?.quantity) || 0;
              const unitPrice = Number(item?.unitPrice ?? item?.sellPrice) || 0;
              const lineTotal = qty * unitPrice;
              const barCode =
                item?.barCode ??
                item?.product?.barCode ??
                "—";

              return (
                <View
                  key={item?.productId ?? idx}
                  style={[styles.tableRow, idx % 2 === 1 && styles.tableRowAlt]}
                  wrap={false}
                >
                  <Text style={[styles.tdMuted, styles.colIndex]}>
                    {idx + 1}
                  </Text>
                  <Text style={[styles.tdMuted, styles.colBarcode]}>
                    {String(barCode)}
                  </Text>
                  <Text style={[styles.td, styles.colProduct]}>
                    {item?.productName ??
                      item?.product?.productName ??
                      String(item?.productId ?? "")}
                  </Text>
                  <Text style={[styles.td, styles.colQty]}>{qty}</Text>
                  <Text style={[styles.td, styles.colPrice]}>
                    {formatMoney(unitPrice)}
                  </Text>
                  <Text style={[styles.tdBold, styles.colTotal]}>
                    {formatMoney(lineTotal)}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Summary */}
          <View style={styles.summaryWrapper} wrap={false}>
            <View style={styles.summaryBox}>
              <View style={styles.summarySubRow}>
                <Text style={styles.summarySubLabel}>Articles</Text>
                <Text style={styles.summarySubValue}>{items.length}</Text>
              </View>
              <View style={styles.summarySubRow}>
                <Text style={styles.summarySubLabel}>Quantité totale</Text>
                <Text style={styles.summarySubValue}>{totalQuantity}</Text>
              </View>
              <View style={styles.summaryTotalRow}>
                <Text style={styles.summaryLabel}>Total</Text>
                <Text style={styles.summaryValue}>
                  {formatMoney(totalPrice)}
                </Text>
              </View>
            </View>
          </View>

          {/* QR Code & Public Verification URL */}
          {qrSrc && (
            <View style={styles.qrSection} wrap={false}>
              <Image src={qrSrc} style={styles.qrImage} />
              <View style={styles.qrInfo}>
                <Text style={styles.qrTitle}>Vérifier cette facture en ligne</Text>
                {/* Printed URL — can be commented out later if not needed */}
                {/* <Text style={styles.qrUrl}>{lookupUrl}</Text> */}
              </View>
            </View>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer} fixed>
          <View style={{ flexDirection: "row" }}>
            <Text style={styles.footerBrand}>Robesi Delivery</Text>
            <Text style={styles.footerText}>
              {"  ·  Document généré automatiquement"}
            </Text>
          </View>
          <Text
            style={styles.footerText}
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} / ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}

function buildPublicErrorResponse(status) {
  const messages = {
    401: {
      fr: "Vous n'êtes pas autorisé à accéder à cette facture.",
      ar: "غير مصرح لك بالوصول إلى هذه الفاتورة.",
    },
    403: {
      fr: "Si cette facture existe, elle ne vous appartient pas.",
      ar: "إذا كانت هذه الفاتورة موجودة، فهي لا تخصك.",
    },
    404: {
      fr: "Facture introuvable. Vérifiez l'identifiant public saisi.",
      ar: "الفاتورة غير موجودة. يرجى التحقق من المعرف العام المدخل.",
    },
  };
  const msg = messages[status] ?? messages[404];
  const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${status} - Facture</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #fafaf8; color: #1f1d1a; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; }
    .card { max-width: 520px; width: 100%; background: #ffffff; border: 1px solid #e4ddd2; border-radius: 16px; padding: 32px; text-align: center; box-shadow: 0 4px 16px rgba(0,0,0,0.06); }
    .code { display: inline-block; background: #f2cc8f; color: #1f1d1a; font-weight: 700; font-size: 13px; padding: 4px 12px; border-radius: 999px; margin-bottom: 16px; }
    .msg-fr { font-size: 16px; font-weight: 600; margin: 0 0 14px; line-height: 1.5; }
    .msg-ar { font-size: 17px; font-weight: 600; margin: 0; line-height: 1.7; direction: rtl; color: #6b6560; }
  </style>
</head>
<body>
  <div class="card">
    <span class="code">${status}</span>
    <p class="msg-fr">${msg.fr}</p>
    <p class="msg-ar">${msg.ar}</p>
  </div>
</body>
</html>`;
  return new NextResponse(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

export async function GET(req, { params }) {
  const cookieToken = req.cookies.get("token")?.value;
  const headerToken = req.headers
    .get("authorization")
    ?.replace(/^Bearer\s+/i, "")
    .trim();
  const rawToken = cookieToken || headerToken || null;
  const role = getRoleFromToken(rawToken);

  try {
    const { id } = await params;
    const publicIdParam = decodeURIComponent(String(id)).trim();

    // Public PDF route: works with or without auth token using invoice publicId
    const authHeader =
      req.headers.get("authorization") ||
      (cookieToken ? `Bearer ${cookieToken}` : undefined);

    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;
    const { data } = await axios.get(
      `${apiBaseUrl}/api/invoices/public/${encodeURIComponent(publicIdParam)}`,
      {
        headers: authHeader ? { Authorization: authHeader } : {},
      }
    );

    const invoice = data?.invoice ?? data?.data ?? data;

    // Resolve delivery company name if backend only returned deliveryCompanyId
    const dcId = invoice?.deliveryCompanyId;
    if (dcId && !invoice?.deliveryCompanyName && !invoice?.deliveryCompany?.name) {
      try {
        const dcRes = await axios.get(`${apiBaseUrl}/api/delivery-companies`, {
          headers: authHeader ? { Authorization: authHeader } : {},
        });
        const dcList = Array.isArray(dcRes.data)
          ? dcRes.data
          : dcRes.data?.items ?? dcRes.data?.data ?? [];
        const matched = dcList.find((c) => String(c.id) === String(dcId));
        if (matched) {
          invoice.deliveryCompanyName = matched.name;
        }
      } catch {
        // Optional lookup
      }
    }

    const origin =
      req.nextUrl?.origin || process.env.NEXT_PUBLIC_SITE_URL || "";
    const resolvedPublicId =
      invoice?.publicId ?? invoice?.public_id ?? publicIdParam;
    const lookupUrl = origin
      ? `${origin}/fr?invoiceId=${encodeURIComponent(String(resolvedPublicId))}`
      : "";

    const pdfDoc = <InvoicePDF invoice={invoice} lookupUrl={lookupUrl} />;
    const pdfStream = await pdf(pdfDoc).toBlob();
    const buffer = await pdfStream.arrayBuffer();

    const safeFileName = String(resolvedPublicId).replace(
      /[^a-zA-Z0-9_-]/g,
      "_"
    );

    return new NextResponse(Buffer.from(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="invoice-${safeFileName}.pdf"`,
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        Pragma: "no-cache",
        Expires: "0",
        "Surrogate-Control": "no-store",
      },
    });
  } catch (error) {
    const status = error?.response?.status || 500;
    const isStaff = role === EUserRole.ADMIN || role === EUserRole.STOCKER;

    // Always show the bilingual 404 error page on not-found, and 401/403 for non-staff
    if (status === 404 || ((status === 401 || status === 403) && !isStaff)) {
      return buildPublicErrorResponse(status);
    }

    return NextResponse.json(
      {
        message:
          error?.response?.data?.detail ||
          error?.response?.data?.message ||
          "Failed to generate invoice PDF",
      },
      { status }
    );
  }
}
