"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LanguageSwitcher, useT } from "@/i18n";
import { api, errorKey, json } from "@/lib/api";
import styles from "./AuthForm.module.scss";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const t = useT();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const isRegister = mode === "register";

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      await api(`/auth/${mode}`, json("POST", Object.fromEntries(new FormData(event.currentTarget))));
      router.push("/");
    } catch (err) {
      setError(errorKey(err));
      setPending(false);
    }
  }

  return (
    <main className={`container ${styles.auth}`}>
      <div className="toolbar">
        <h1>{t(isRegister ? "auth.register" : "auth.login")}</h1>
        <LanguageSwitcher />
      </div>
      <form className="card form" onSubmit={onSubmit}>
        {isRegister && (
          <label>
            {t("auth.name")}
            <input name="name" required autoComplete="name" />
          </label>
        )}
        <label>
          {t("auth.email")}
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          {t("auth.password")}
          <input name="password" type="password" required minLength={isRegister ? 8 : undefined} autoComplete={isRegister ? "new-password" : "current-password"} />
        </label>
        {error && <p className="error" role="alert">{t(error)}</p>}
        <button disabled={pending}>{t(isRegister ? "auth.registerButton" : "auth.loginButton")}</button>
      </form>
      <p className="muted">
        {t(isRegister ? "auth.haveAccount" : "auth.noAccount")}{" "}
        <Link href={isRegister ? "/login" : "/register"}>{t(isRegister ? "auth.loginButton" : "auth.registerButton")}</Link>
      </p>
    </main>
  );
}
