import type { Metadata, Viewport } from "next";
import { t } from "@feriadex/i18n";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { ConsentBanner } from "../components/ConsentBanner";
import { Background } from "../components/Background";
import { asset } from "../lib/asset";
import { SITE_URL } from "../lib/site";
import { outfit } from "../lib/fonts";
import "../styles/globals.css";

const OG_IMAGE = `${SITE_URL}/images/icon.png`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: t("app.pageTitle"),
  description: t("app.tagline"),
  keywords: [
    "férias",
    "feriados",
    "emendar feriado",
    "CLT",
    "PJ",
    "servidor público",
    "calendário",
    "descanso",
    "planejamento de férias",
    "Brasil",
  ],
  icons: {
    icon: asset("/images/icon.png"),
    apple: asset("/images/icon.png"),
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: SITE_URL,
    siteName: t("app.title"),
    title: t("app.pageTitle"),
    description: t("app.tagline"),
    images: [{ url: OG_IMAGE }],
  },
  twitter: {
    card: "summary",
    title: t("app.pageTitle"),
    description: t("app.tagline"),
    images: [OG_IMAGE],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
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
        <ConsentBanner />
      </body>
    </html>
  );
}
