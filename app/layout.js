import "./globals.css";
import Nav from "@/components/Nav";

export const metadata = { title: "KostKu", description: "Cari dan kelola kost dekat kampus" };

export default function Layout({ children }) {
  return (
    <html lang="id">
      <body>
        <Nav />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
