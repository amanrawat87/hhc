import { Barlow_Condensed, Kanit, Lato, Lora, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/dashboard/ThemeProvider";
import { AuthProvider } from "@/context/AuthContext";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const latoFounder = Lato({
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"],
  variable: "--font-lato",
  display: "swap",
});

const loraFounder = Lora({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

const kanitDisplay = Kanit({
  subsets: ["latin"],
  weight: ["800"],
  variable: "--font-kanit",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://happyhotelierclub.com"
  ),
  title: {
    default: "Happy Hotelier Club | India's Premier Hospitality Community",
    template: "%s | Happy Hotelier Club",
  },
  description:
    "Happy Hotelier Club (HHC) connects hoteliers, hospitality leaders, vetted vendors, and industry experts across India through events, masterclasses, and a trusted vendor directory.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Happy Hotelier Club",
    title: "Happy Hotelier Club | Hospitality Community & Vendor Network",
    description:
      "Connecting hoteliers, hospitality professionals, students, and vetted industry suppliers across India.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${latoFounder.variable} ${loraFounder.variable} ${kanitDisplay.variable} ${barlowCondensed.variable}`}
    >
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
