import type { Metadata } from "next";
import { brand } from "@/lib/config";
import "./globals.css";

const title = `${brand.adminLabel} | ${brand.name}`;
const description = "打田漬物のレシピ管理画面のUI試作。データは表示・操作確認用のサンプルです。";

export const metadata: Metadata = {
  metadataBase: new URL(brand.siteUrl),
  title,
  description,
  robots: { index: false, follow: false },
  icons: { apple: "/apple-touch-icon.png" },
  openGraph: {
    title, description,
    images: [{ url: "/ogp.png", width: 1200, height: 630, alt: brand.name }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/ogp.png"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ja"><body>{children}</body></html>;
}
