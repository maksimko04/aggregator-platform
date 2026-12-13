import type { Metadata } from "next";
import "./globals.scss";

export const metadata: Metadata = {
  title: "Розклад занять",
  description: "Агрегатор розкладів занять університетів",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
