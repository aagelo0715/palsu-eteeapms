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
        <link rel="icon" type="image/png" href="/palsu-logo.png" />
      </head>
      <body className="h-full font-sans antialiased text-slate-900 bg-slate-50 selection:bg-blue-600 selection:text-white relative min-h-screen">
        {/* PalSU Low-Opacity Campus Background Watermark */}
        <div
          className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-no-repeat opacity-[0.045] mix-blend-multiply print:hidden"
          style={{ backgroundImage: "url('/palsu-bg.jpg')" }}
          aria-hidden="true"
        />
        <div className="relative z-10 min-h-full flex flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
