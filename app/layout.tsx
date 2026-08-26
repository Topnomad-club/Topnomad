import type { Metadata } from "next";
import { Instrument_Serif, Raleway } from "next/font/google";
import "./globals.css";
import { PageTransition } from "@/components/page-transition/PageTransition";
import { EnquiryProvider } from "@/components/enquiry/EnquiryProvider";

/* Type is locked: Instrument Serif display, Raleway UI/body. Do not
   substitute (authority §29, BRIEF DQ1). Self-hosted via next/font so there
   is no external request and no layout shift. */
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const raleway = Raleway({
  variable: "--font-raleway",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://topnomads.club"),
  title: "Top Nomad — Africa, handled.",
  description:
    "Curated travel across Africa. Tours, travel services and readiness training for tourism businesses. Every route researched, every stay booked, every detail checked.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Top Nomad — Africa, handled.",
    description:
      "Curated travel across Africa. Every route researched, every stay booked, every detail checked — before any of it reaches you.",
    url: "/",
    siteName: "Top Nomad",
    images: [{ url: "/assets/topnomad_hero_image.png", width: 1088, height: 608 }],
    locale: "en_NG",
    type: "website",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/brand/mark-square.png", type: "image/png" },
    ],
    apple: "/brand/mark-square.png",
  },
};

export const viewport = {
  themeColor: "#f6f3ed",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${raleway.variable}`}
    >
      <body>
        <PageTransition>
          <EnquiryProvider>{children}</EnquiryProvider>
        </PageTransition>
      </body>
    </html>
  );
}
