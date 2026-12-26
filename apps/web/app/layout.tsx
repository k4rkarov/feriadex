import type { Metadata, Viewport } from "next";
import { t } from "@feriadex/i18n";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { ConsentBanner } from "../components/ConsentBanner";
import { DonateDialog } from "../components/DonateDialog";
import { Background } from "../components/Background";
import { asset } from "../lib/asset";
import { SITE_URL } from "../lib/site";
import { pageMetadata } from "../lib/seo";
import { outfit } from "../lib/fonts";
import "../styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...pageMetadata({ title: t("app.pageTitle"), description: t("meta.description"), path: "/" }),
  applicationName: t("app.title"),
  keywords: [
    "férias",
    "feriados",
    "emendar feriado",
    "feriados 2027",
    "melhor data para tirar férias",
    "calendário de feriados",
    "CLT",
    "PJ",
    "servidor público",
    "calendário",
    "descanso",
    "planejamento de férias",
    "Brasil",
  ],
  icons: {
    icon: [
      { url: asset("/images/icon-192.png"), sizes: "192x192", type: "image/png" },
      { url: asset("/images/icon-512.png"), sizes: "512x512", type: "image/png" },
    ],
    apple: asset("/images/apple-touch-icon.png"),
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f7f9" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1115" },
  ],
};

// Apply the saved/system theme before paint to avoid a flash.
const themeInit = `(function(){try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t)}else{document.documentElement.setAttribute('data-theme',matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={outfit.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <Background />
        <div className="relative z-10 mx-auto w-full max-w-4xl px-4 sm:px-6">
          <Header />
          <main>{children}</main>
          <Footer />
        </div>
        <DonateDialog />
        <ConsentBanner />
      </body>
    </html>
  );
}
