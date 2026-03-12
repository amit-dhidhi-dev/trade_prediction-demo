import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata = {
  title: "TradeIQ | Institutional Grade AI Stock Predictions",
  description: "Gain a mathematical edge in the Indian market with ensemble machine learning models and high-precision trading signals.",
};

import { ThemeProvider } from "@/app/components/ThemeContext";

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${outfit.variable} font-sans antialiased`}
      >
        <ThemeProvider>
          <div className="theme-wrapper">
            {children}
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
