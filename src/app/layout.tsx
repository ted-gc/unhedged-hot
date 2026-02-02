import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "🔥 Hot Unhedged Markets",
  description: "Discover the hottest prediction markets on Unhedged - ranked by activity, volume, and price movement",
  openGraph: {
    title: "Hot Unhedged Markets",
    description: "Discover the hottest prediction markets on Unhedged",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
