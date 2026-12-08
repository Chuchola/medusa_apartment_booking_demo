import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import { Cormorant_Garamond, Inter, Source_Code_Pro } from "next/font/google"
import "styles/globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

// bookiland fonts: Inter for UI, headings and numbers; Cormorant Garamond only in the logo wordmark
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
})
const logoFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: "600",
  variable: "--font-logo",
  display: "swap",
})
const monoFont = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
})

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-mode="light"
      className={`${inter.variable} ${logoFont.variable} ${monoFont.variable}`}
    >
      <head>
        <link rel="ucp" href="/.well-known/ucp" />
      </head>
      <body className="bg-surface text-on-surface font-sans antialiased">
        <main className="relative">{props.children}</main>
      </body>
    </html>
  )
}
