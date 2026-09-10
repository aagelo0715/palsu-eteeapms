import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PalSU-ETEEAPMS | ETEEAP Management System",
  description:
    "Production-Ready Full-Stack SaaS Dashboard for Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP) at Palawan State University.",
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
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="h-full font-sans antialiased text-slate-900 bg-slate-50 selection:bg-blue-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
