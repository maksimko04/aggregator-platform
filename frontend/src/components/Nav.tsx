"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LanguageSwitcher, useT } from "@/i18n";
import { Avatar } from "./Avatar";
import styles from "./Nav.module.scss";
import { useUser } from "./UserProvider";

const LINKS = [
  { href: "/", label: "nav.schedule" },
] as const;

export function Nav() {
  const pathname = usePathname();
  const { user } = useUser();
  const t = useT();

  return (
    <header className={styles.nav}>
      <nav className="container">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined}>
            {t(link.label)}
          </Link>
        ))}
        <LanguageSwitcher />
        <Link href="/profile" className={styles.user} aria-current={pathname === "/profile" ? "page" : undefined}>
          {user.name}
          <Avatar user={user} size={32} />
        </Link>
      </nav>
    </header>
  );
}
