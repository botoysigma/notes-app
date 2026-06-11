import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Notes — A calmer place to think",
  description:
    "A beautiful, minimal notes app with folders, tags, rich text, and a command palette. Designed with care.",
  applicationName: "Notes",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

// Applies the saved theme + accent before paint to avoid a flash.
const themeScript = `
(function () {
  try {
    var raw = localStorage.getItem("notes-app:v1");
    var theme = "system";
    var accent = null;
    if (raw) {
      var s = JSON.parse(raw);
      if (s && s.state && s.state.settings) {
        theme = s.state.settings.theme || "system";
        accent = s.state.settings.accent || null;
      }
    }
    var dark =
      theme === "dark" ||
      (theme === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    if (dark) document.documentElement.classList.add("dark");
    var hex = { amber:"#ff9f0a", blue:"#0a84ff", purple:"#bf5af2", pink:"#ff375f", green:"#30d158", red:"#ff453a" };
    var soft = { amber:"rgba(255,159,10,.14)", blue:"rgba(10,132,255,.14)", purple:"rgba(191,90,242,.14)", pink:"rgba(255,55,95,.14)", green:"rgba(48,209,88,.14)", red:"rgba(255,69,58,.14)" };
    if (accent && hex[accent]) {
      document.documentElement.style.setProperty("--accent", hex[accent]);
      document.documentElement.style.setProperty("--accent-soft", soft[accent]);
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
