"use client";

import { createContext, useContext } from "react";
import { useT } from "@/i18n";
import { User } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

const UserContext = createContext<{ user: User; reload: () => void } | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const me = useFetch<User>("/me");
  const t = useT();

  if (me.error) return <p className="container error">{t(`error.${me.error}`)}</p>;
  if (!me.data) return <p className="container muted">{t("common.loading")}</p>;
  return <UserContext value={{ user: me.data, reload: me.reload }}>{children}</UserContext>;
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used inside UserProvider");
  return context;
}
