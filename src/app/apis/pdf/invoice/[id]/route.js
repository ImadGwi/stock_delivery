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

const headerLogoPath = path.join(process.cwd(), "public", "pdf_header.jpg");
let headerLogoSrc = null;

try {
  const logoBuffer = fs.readFileSync(headerLogoPath);
  headerLogoSrc = `data:image/jpeg;base64,${logoBuffer.toString("base64")}`;
} catch {
  headerLogoSrc = null;
}

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#1f1d1a",
  },
  headerLogo: {
    width: "100%",
    maxHeight: 90,
    objectFit: "contain",
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 1,
    borderBottomColor: "#e4ddd2",
    paddingBottom: 12,
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
  },
  metaText: {
    fontSize: 9,
    color: "#6b6560",
    marginTop: 3,
  },
  customerBox: {
    backgroundColor: "#f3efe8",
    padding: 10,
    borderRadius: 6,
    marginBottom: 16,
  },
  customerLabel: {
    fontSize: 8,
    color: "#6b6560",
    textTransform: "uppercase",
    marginBottom: 3,
  },
  customerName: {
    fontSize: 12,
    fontWeight: "bold",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f3efe8",
    borderBottomWidth: 1,
    borderBottomColor: "#e4ddd2",
    paddingVertical: 7,
    paddingHorizontal: 8,
    fontWeight: "bold",
    fontSize: 9,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e4ddd2",
    paddingVertical: 7,
    paddingHorizontal: 8,
    fontSize: 9,
  },
  colProduct: { flex: 3 },
  colQty: { flex: 1, textAlign: "right" },
  colPrice: { flex: 1.5, textAlign: "right" },
  colTotal: { flex: 1.5, textAlign: "right" },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 16,
    paddingTop: 10,
    borderTopWidth: 1.5,
    borderTopColor: "#1f1d1a",
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: "bold",
    marginRight: 16,
  },
  summaryValue: {
    fontSize: 12,
    fontWeight: "bold",
  },
});

function InvoicePDF({ invoice }) {
  const items = Array.isArray(invoice?.items) ? invoice.items : [];
  const totalPrice =
    invoice?.totalPrice ??
    items.reduce(
      (sum, it) =>
        sum + (Number(it?.quantity) || 0) * (Number(it?.unitPrice ?? it?.sellPrice) || 0),
      0
    );

  const createdAt = invoice?.createdAt
    ? new Date(invoice.createdAt).toLocaleString("fr-FR")
    : "—";

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {headerLogoSrc && <Image src={headerLogoSrc} style={styles.headerLogo} />}

        <View style={styles.titleRow}>
          <View>
            <Text style={styles.title}>Facture #{String(invoice?.id ?? "")}</Text>
            <Text style={styles.metaText}>Date: {createdAt}</Text>
          </View>
        </View>

        <View style={styles.customerBox}>
          <Text style={styles.customerLabel}>Client</Text>
          <Text style={styles.customerName}>
            {invoice?.customerName ?? invoice?.customer?.name ?? String(invoice?.customerId ?? "—")}
          </Text>
        </View>

        <View style={styles.tableHeader}>
          <Text style={styles.colProduct}>Produit</Text>
          <Text style={styles.colQty}>Qté</Text>
          <Text style={styles.colPrice}>Prix unit.</Text>
          <Text style={styles.colTotal}>Sous-total</Text>
        </View>

        {items.map((item, idx) => {
          const qty = Number(item?.quantity) || 0;
          const unitPrice = Number(item?.unitPrice ?? item?.sellPrice) || 0;
          const lineTotal = qty * unitPrice;

          return (
            <View key={item?.productId ?? idx} style={styles.tableRow}>
              <Text style={styles.colProduct}>
                {item?.productName ?? item?.product?.productName ?? String(item?.productId ?? "")}
              </Text>
              <Text style={styles.colQty}>{qty}</Text>
              <Text style={styles.colPrice}>{unitPrice.toLocaleString()} DZD</Text>
              <Text style={styles.colTotal}>{lineTotal.toLocaleString()} DZD</Text>
            </View>
          );
        })}

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total:</Text>
          <Text style={styles.summaryValue}>{Number(totalPrice).toLocaleString()} DZD</Text>
        </View>
      </Page>
    </Document>
  );
}

export async function GET(req, { params }) {
  try {
    const { id } = await params;

    // TODO: Restrict PDF access so each user/customer can only read their own invoices.
    const token = req.cookies.get("token")?.value;
    const authHeader =
      req.headers.get("authorization") || (token ? `Bearer ${token}` : undefined);

    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;
    const { data } = await axios.get(
      `${apiBaseUrl}/api/invoices/${encodeURIComponent(id)}`,
      {
        headers: authHeader ? { Authorization: authHeader } : {},
      }
    );

    const invoice = data?.invoice ?? data?.data ?? data;

    const pdfDoc = <InvoicePDF invoice={invoice} />;
    const pdfStream = await pdf(pdfDoc).toBlob();
    const buffer = await pdfStream.arrayBuffer();

    return new NextResponse(Buffer.from(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="invoice-${id}.pdf"`,
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        Pragma: "no-cache",
        Expires: "0",
        "Surrogate-Control": "no-store",
      },
    });
  } catch (error) {
    const status = error?.response?.status || 500;
    if (status === 403) {
      const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>403 - Accès refusé</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #fafaf8; color: #1f1d1a; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; }
    .card { max-width: 520px; width: 100%; background: #ffffff; border: 1px solid #e4ddd2; border-radius: 16px; padding: 32px; text-align: center; box-shadow: 0 4px 16px rgba(0,0,0,0.06); }
    .code { display: inline-block; background: #fef2f2; color: #dc2626; font-weight: 700; font-size: 13px; padding: 4px 12px; border-radius: 999px; margin-bottom: 16px; }
    .msg-fr { font-size: 16px; font-weight: 600; margin: 0 0 14px; line-height: 1.5; }
    .msg-ar { font-size: 17px; font-weight: 600; margin: 0; line-height: 1.7; direction: rtl; color: #5c6082; }
  </style>
</head>
<body>
  <div class="card">
    <span class="code">403</span>
    <p class="msg-fr">Si cette facture existe, elle ne vous appartient pas.</p>
    <p class="msg-ar">إذا كانت هذه الفاتورة موجودة، فهي لا تخصك.</p>
  </div>
</body>
</html>`;
      return new NextResponse(html, {
        status: 403,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    return NextResponse.json(
      { message: error?.response?.data?.message || "Failed to generate invoice PDF" },
      { status }
    );
  }
}
