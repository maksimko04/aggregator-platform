import { Nav } from "@/components/Nav";
import { UserProvider } from "@/components/UserProvider";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <UserProvider>
      <Nav />
      <main className="container">{children}</main>
    </UserProvider>
  );
}
