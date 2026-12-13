"use client";

import { useEffect, useSyncExternalStore } from "react";
import { en } from "./en";
import styles from "./LanguageSwitcher.module.scss";
import { Messages, uk } from "./uk";

const LOCALES = { uk, en };
const NAMES: Record<Locale, string> = { uk: "Українська", en: "English" };
const DEFAULT: Locale = "uk";
const STORAGE_KEY = "locale";
const CHANGE_EVENT = "localechange";

export type Locale = keyof typeof LOCALES;
type Key = keyof Messages;

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function readLocale(): Locale {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved && saved in LOCALES ? (saved as Locale) : DEFAULT;
}

export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, readLocale, () => DEFAULT);
}

export function useT() {
  const messages: Record<string, string> = LOCALES[useLocale()];

  return (key: Key | (string & {}), params: Record<string, string | number> = {}) =>
    (messages[key] ?? key).replace(/\{(\w+)\}/g, (placeholder, name) => String(params[name] ?? placeholder));
}

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useT();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <select
      className={styles.switcher}
      aria-label={t("lang.label")}
      value={locale}
      onChange={(event) => {
        localStorage.setItem(STORAGE_KEY, event.target.value);
        window.dispatchEvent(new Event(CHANGE_EVENT));
      }}
    >
      {Object.entries(NAMES).map(([code, name]) => (
        <option key={code} value={code}>
          {name}
        </option>
      ))}
    </select>
  );
}
