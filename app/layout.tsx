import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PalSU-ETEEAPMS | ETEEAP Management System",
  description:
    "Role-Based ETEEAP Management System for Competency Mapping and Evaluation Tracking at Palawan State University.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" type="image/png" href="/palsu-logo.png" />
      </head>
      <body className="h-full font-sans antialiased text-slate-900 bg-[#F8F9FB] selection:bg-[#0F2942] selection:text-white relative min-h-screen">
        <div className="relative z-10 min-h-full flex flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
