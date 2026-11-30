import type { Metadata } from "next"
import { Archivo, IBM_Plex_Sans_Arabic } from "next/font/google"
import SiteHeader from "@/components/site-header"
import { LanguageProvider } from "@/contexts/LanguageContext"
import { publicAssetPath } from "@/lib/utils"
import "@/app/globals.css"

const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo" })
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://syriadata.net"),
  title: { default: "بيانات سوريا | SyriaData", template: "%s | SyriaData" },
  description: "بيانات وإحصاءات ومصادر بحثية عن سوريا",
  icons: { icon: publicAssetPath("/favicon.ico") },
  robots: process.env.NEXT_PUBLIC_BASE_PATH ? { index: false, follow: false } : undefined,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${archivo.variable} ${arabic.variable}`} suppressHydrationWarning>
      <body>
        <LanguageProvider>
          <SiteHeader />
          {children}
        </LanguageProvider>
      </body>
    </html>
  )
}
