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
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const payload = JSON.parse(atob(padded));
    return payload?.role ? String(payload.role).toLowerCase() : null;
  } catch {
    return null;
  }
}

const headerLogoPath = path.join(process.cwd(), "public", "pdf_header_com.jpg");
let headerLogoSrc = null;

try {
  const logoBuffer = fs.readFileSync(headerLogoPath);
  headerLogoSrc = `data:image/jpeg;base64,${logoBuffer.toString("base64")}`;
} catch {
  headerLogoSrc = null;
}

const COLORS = {
  primary: "#f2cc8f",
  primaryForeground: "#1f1d1a",
  secondary: "#5c6082",
  background: "#fafaf8",
  surface: "#ffffff",
  surfaceMuted: "#f3efe8",
  foreground: "#1f1d1a",
  mutedForeground: "#6b6560",
  border: "#e4ddd2",
};

const formatMoney = (value) =>
  `${Number(value || 0)
    .toLocaleString("fr-FR")
    .replace(/\u202f|\u00a0/g, " ")} DZD`;

const styles = StyleSheet.create({
  page: {
    paddingTop: 32,
    paddingHorizontal: 32,
    paddingBottom: 56,
    fontSize: 9,
    fontFamily: "Helvetica",
    color: COLORS.foreground,
    backgroundColor: COLORS.surface,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 12,
    marginBottom: 16,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.border,
  },
  logo: {
    maxHeight: 54,
    maxWidth: 180,
    objectFit: "contain",
  },
  brandFallback: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: COLORS.foreground,
  },
  headerRight: {
    alignItems: "flex-end",
  },
  title: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: COLORS.foreground,
  },
  subtitle: {
    fontSize: 9,
    color: COLORS.secondary,
    marginTop: 3,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  th: {
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    color: COLORS.primaryForeground,
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  tableRowAlt: {
    backgroundColor: COLORS.background,
  },
  td: { fontSize: 8.5, color: COLORS.foreground },
  tdMuted: { fontSize: 8.5, color: COLORS.mutedForeground },
  tdBold: { fontSize: 8.5, fontFamily: "Helvetica-Bold", color: COLORS.foreground },
  colPublicId: { flex: 1.4, paddingRight: 5 },
  colName: { flex: 1.5, paddingRight: 5 },
  colPhone: { flex: 1.1, paddingRight: 5 },
  colLocation: { flex: 1.1, paddingRight: 5 },
  colCompany: { flex: 1.3, paddingRight: 5 },
  colDate: { flex: 1.1, paddingRight: 5 },
  colQty: { flex: 0.6, textAlign: "right", paddingRight: 5 },
  colTotal: { flex: 1.3, textAlign: "right" },
  summaryWrapper: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 18,
  },
  summaryBox: {
    minWidth: 230,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summarySubRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 7,
    paddingHorizontal: 12,
    backgroundColor: COLORS.surfaceMuted,
  },
  summarySubLabel: { fontSize: 9, color: COLORS.mutedForeground },
  summarySubValue: { fontSize: 9, fontFamily: "Helvetica-Bold" },
  summaryTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: COLORS.primary,
  },
  summaryLabel: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: COLORS.primaryForeground,
    textTransform: "uppercase",
  },
  summaryValue: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: COLORS.primaryForeground,
  },
  footer: {
    position: "absolute",
    left: 32,
    right: 32,
    bottom: 20,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: { fontSize: 8, color: COLORS.mutedForeground },
});

function UnpaidInvoicesPDF({ invoices, companyName, summary = null }) {
  const grandTotal =
    summary?.totalPrice ??
    invoices.reduce((sum, inv) => sum + (Number(inv?.totalPrice) || 0), 0);
  const grandQty =
    summary?.totalQuantity ??
    invoices.reduce((sum, inv) => sum + (Number(inv?.totalQuantity) || 0), 0);
  const generatedAt = new Date().toLocaleString("fr-FR");

  return (
    <Document title="Factures non payées" author="Robesi Delivery">
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          {headerLogoSrc ? (
            <Image src={headerLogoSrc} style={styles.logo} />
          ) : (
            <Text style={styles.brandFallback}>Robesi Delivery</Text>
          )}
          <View style={styles.headerRight}>
            <Text style={styles.title}>FACTURES NON PAYÉES</Text>
            {companyName && (
              <Text style={styles.subtitle}>Livraison: {companyName}</Text>
            )}
            <Text style={styles.subtitle}>Généré le: {generatedAt}</Text>
          </View>
        </View>

        <View>
          <View style={styles.tableHeader} fixed>
            <Text style={[styles.th, styles.colPublicId]}>Réf.</Text>
            <Text style={[styles.th, styles.colName]}>Nom</Text>
            <Text style={[styles.th, styles.colPhone]}>Téléphone</Text>
            <Text style={[styles.th, styles.colLocation]}>Wilaya</Text>
            <Text style={[styles.th, styles.colCompany]}>Livraison</Text>
            <Text style={[styles.th, styles.colDate]}>Date</Text>
            <Text style={[styles.th, styles.colQty]}>Qté</Text>
            <Text style={[styles.th, styles.colTotal]}>Total</Text>
          </View>

          {invoices.map((inv, idx) => {
            const createdAt = inv?.createdAt
              ? new Date(inv.createdAt).toLocaleDateString("fr-FR")
              : "—";
            return (
              <View
                key={inv?.publicId ?? idx}
                style={[styles.tableRow, idx % 2 === 1 && styles.tableRowAlt]}
                wrap={false}
              >
                <Text style={[styles.tdMuted, styles.colPublicId]}>
                  {String(inv?.publicId ?? inv?.public_id ?? "—")}
                </Text>
                <Text style={[styles.td, styles.colName]}>
                  {String(inv?.name ?? inv?.customerName ?? "—")}
                </Text>
                <Text style={[styles.td, styles.colPhone]}>
                  {String(inv?.phone ?? "—")}
                </Text>
                <Text style={[styles.td, styles.colLocation]}>
                  {String(inv?.location ?? inv?.wilaya ?? "—")}
                </Text>
                <Text style={[styles.td, styles.colCompany]}>
                  {String(inv?.deliveryCompanyName ?? "—")}
                </Text>
                <Text style={[styles.tdMuted, styles.colDate]}>{createdAt}</Text>
                <Text style={[styles.td, styles.colQty]}>
                  {Number(inv?.totalQuantity ?? 0)}
                </Text>
                <Text style={[styles.tdBold, styles.colTotal]}>
                  {formatMoney(inv?.totalPrice)}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.summaryWrapper} wrap={false}>
          <View style={styles.summaryBox}>
            <View style={styles.summarySubRow}>
              <Text style={styles.summarySubLabel}>Nombre de factures</Text>
              <Text style={styles.summarySubValue}>{invoices.length}</Text>
            </View>
            <View style={styles.summarySubRow}>
              <Text style={styles.summarySubLabel}>Quantité totale</Text>
              <Text style={styles.summarySubValue}>{grandQty}</Text>
            </View>
            <View style={styles.summaryTotalRow}>
              <Text style={styles.summaryLabel}>Total dû</Text>
              <Text style={styles.summaryValue}>{formatMoney(grandTotal)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>Robesi Delivery</Text>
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

export async function GET(req) {
  const cookieToken = req.cookies.get("token")?.value;
  const headerToken = req.headers
    .get("authorization")
    ?.replace(/^Bearer\s+/i, "")
    .trim();
  const rawToken = cookieToken || headerToken || null;
  const role = getRoleFromToken(rawToken);

  if (role !== EUserRole.ADMIN && role !== EUserRole.STOCKER) {
    return NextResponse.json(
      { message: "Forbidden: admin or stocker access required" },
      { status: 403 }
    );
  }

  try {
    const authHeader =
      req.headers.get("authorization") ||
      (cookieToken ? `Bearer ${cookieToken}` : undefined);
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;
    const deliveryCompanyId = req.nextUrl.searchParams.get("deliveryCompanyId");

    // Dedicated unpaid endpoint — omits deliveryCompanyId (null) to return all unpaid invoices
    const params = {};
    if (deliveryCompanyId) {
      params.deliveryCompanyId = deliveryCompanyId;
    }

    const { data } = await axios.get(`${apiBaseUrl}/api/invoices/unpaid`, {
      params,
      headers: authHeader ? { Authorization: authHeader } : {},
    });

    const invoices = Array.isArray(data)
      ? data
      : data?.items ?? data?.data ?? [];
    const summary =
      data && !Array.isArray(data)
        ? {
          totalPrice: data.totalPrice ?? data.grandTotal ?? undefined,
          totalQuantity: data.totalQuantity ?? undefined,
        }
        : null;

    // Resolve delivery company names once for all unpaid invoices
    let companyName = null;
    const companyNameById = {};
    const needsCompanyLookup =
      Boolean(deliveryCompanyId) ||
      invoices.some(
        (inv) =>
          (inv?.deliveryCompanyId ?? inv?.delivery_company_id) &&
          !inv?.deliveryCompanyName &&
          !inv?.deliveryCompany?.name
      );

    if (needsCompanyLookup) {
      try {
        const dcRes = await axios.get(`${apiBaseUrl}/api/delivery-companies`, {
          headers: authHeader ? { Authorization: authHeader } : {},
        });
        const dcList = Array.isArray(dcRes.data)
          ? dcRes.data
          : dcRes.data?.items ?? dcRes.data?.data ?? [];
        for (const c of dcList) {
          if (c?.id !== undefined && c?.id !== null) {
            companyNameById[String(c.id)] = c.name;
          }
        }
        if (deliveryCompanyId) {
          companyName = companyNameById[String(deliveryCompanyId)] ?? null;
        }
      } catch {
        // Optional lookup
      }
    }

    const enrichedInvoices = invoices.map((inv) => {
      const dcId = inv?.deliveryCompanyId ?? inv?.delivery_company_id;
      const resolvedName =
        inv?.deliveryCompanyName ??
        inv?.deliveryCompany?.name ??
        (dcId !== undefined && dcId !== null
          ? companyNameById[String(dcId)] ?? null
          : null);
      return { ...inv, deliveryCompanyName: resolvedName };
    });

    const pdfDoc = (
      <UnpaidInvoicesPDF
        invoices={enrichedInvoices}
        companyName={companyName}
        summary={summary}
      />
    );
    const pdfStream = await pdf(pdfDoc).toBlob();
    const buffer = await pdfStream.arrayBuffer();

    return new NextResponse(Buffer.from(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'inline; filename="unpaid-invoices.pdf"',
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        Pragma: "no-cache",
        Expires: "0",
        "Surrogate-Control": "no-store",
      },
    });
  } catch (error) {
    const status = error?.response?.status || 500;
    return NextResponse.json(
      {
        message:
          error?.response?.data?.detail ||
          error?.response?.data?.message ||
          "Failed to generate unpaid invoices PDF",
      },
      { status }
    );
  }
}
