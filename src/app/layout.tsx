import type { Metadata } from "next";
import "./globals.css";

const title = "Pay $1 to see what happens.";
const description = "Seriously. That's it.";

export const metadata: Metadata = {
  title,
  description,
  // Open Graph / Twitter cards so the joke travels well when shared.
  openGraph: {
    title,
    description,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-white text-black">
        {children}
      </body>
    </html>
  );
}
