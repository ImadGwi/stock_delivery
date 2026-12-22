import { Plus_Jakarta_Sans, Cairo } from "next/font/google";
import "@/app/globals.css";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { supportedLocales, isRTL } from "@/lib/i18n/languages";
import { Toaster } from "@/components/ui/sonner";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata = {
  title: "Robesi Delivery",
  description: "Application multilingue de gestion de stock et livraison",
  icons: {
    icon: [{ url: "/logo.webp", type: "image/webp" }],
    shortcut: "/logo.webp",
    apple: "/logo.webp",
  },
  openGraph: {
    title: "Robesi Delivery",
    description: "Application multilingue de gestion de stock et livraison",
    images: [{ url: "/logo.webp", alt: "Robesi Delivery" }],
  },
  twitter: {
    card: "summary",
    title: "Robesi Delivery",
    description: "Application multilingue de gestion de stock et livraison",
    images: ["/logo.webp"],
  },
};

export function generateStaticParams() {
  return supportedLocales.map((lang) => ({ lang }));
}

export default async function LocaleLayout({ children, params }) {
  const { lang } = await params;

  if (!supportedLocales.includes(lang)) {
    notFound();
  }

  const messages = await getMessages();
  const rtl = isRTL(lang);
  const dir = rtl ? "rtl" : "ltr";
  const activeFont = rtl ? cairo.className : plusJakartaSans.className;

  return (
    <html
      lang={lang}
      dir={dir}
      className={`${plusJakartaSans.variable} ${cairo.variable} h-full antialiased`}
    >
      <body
        className={`${activeFont} min-h-full flex flex-col bg-background text-foreground antialiased`}
      >
        <NextIntlClientProvider messages={messages} locale={lang}>
          {children}
          <Toaster richColors position="top-center" />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
