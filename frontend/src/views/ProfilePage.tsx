"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { useUser } from "@/components/UserProvider";
import { useT } from "@/i18n";
import { IMAGE_ACCEPT, api, errorKey, json, upload } from "@/lib/api";
import { University, User } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";
import styles from "./ProfilePage.module.scss";

export default function ProfilePage() {
  const router = useRouter();
  const { user, reload } = useUser();
  const t = useT();
  const [message, setMessage] = useState<{ form: string; key: string; ok: boolean } | null>(null);
  const [pending, setPending] = useState("");

  async function run(form: string, action: () => Promise<unknown>, successKey: string) {
    setPending(form);
    setMessage(null);
    try {
      await action();
      setMessage({ form, key: successKey, ok: true });
      reload();
    } catch (err) {
      setMessage({ form, key: errorKey(err), ok: false });
    }
    setPending("");
  }

  const status = (form: string) =>
    message?.form === form && (
      <p className={message.ok ? "success" : "error"} role="status">{t(message.key)}</p>
    );

  const formData = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    return Object.fromEntries(new FormData(event.currentTarget));
  };

  return (
    <>
      <h1>{t("profile.title")}</h1>

      <section className={`card ${styles.head}`}>
        <Avatar user={user} size={96} />
        <div>
          <b>{user.name}</b>
          <div className="muted">{user.email}</div>
          <label className="button">
            {t(pending === "avatar" ? "common.loading" : "profile.changeAvatar")}
            <input
              className="visually-hidden"
              type="file"
              accept={IMAGE_ACCEPT}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) run("avatar", () => api("/me/avatar", upload(file)), "profile.avatarUpdated");
              }}
            />
          </label>
          {status("avatar")}
        </div>
      </section>

      <form
        className="card form"
        onSubmit={(event) => {
          const data = formData(event);
          run("profile", () => api("/me", json("PATCH", data)), "profile.saved");
        }}
      >
        <h2>{t("profile.data")}</h2>
        <label>
          {t("auth.name")}
          <input name="name" defaultValue={user.name} required />
        </label>
        <ScheduleSourceFields user={user} />
        {status("profile")}
        <button disabled={pending === "profile"}>{t("common.save")}</button>
      </form>

      <button
        className="secondary"
        onClick={async () => {
          await api("/auth/logout", { method: "POST" });
          router.push("/login");
        }}
      >
        {t("auth.logout")}
      </button>
    </>
  );
}

function ScheduleSourceFields({ user }: { user: User }) {
  const t = useT();
  const universities = useFetch<University[]>("/schedule/universities");
  const [university, setUniversity] = useState(user.university ?? "");
  const [group, setGroup] = useState(user.group ?? "");
  const [options, setOptions] = useState<string[]>([]);

  useEffect(() => {
    if (!university || group.length < 2) return;
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ university, group });
      api<string[]>(`/schedule/groups?${params}`).then(setOptions, () => {});
    }, 300);
    return () => clearTimeout(timer);
  }, [university, group]);

  return (
    <>
      <label>
        {t("profile.university")}
        <select name="university" value={university} onChange={(event) => setUniversity(event.target.value)}>
          <option value="">{t("profile.universityNone")}</option>
          {universities.data?.map(({ id, name }) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </select>
      </label>
      <label>
        {t("profile.group")}
        <input name="group" value={group} onChange={(event) => setGroup(event.target.value)} list="groups" placeholder={t("profile.groupPlaceholder")} autoComplete="off" />
        <datalist id="groups">
          {options.map((option) => (
            <option key={option} value={option} />
          ))}
        </datalist>
      </label>
    </>
  );
}
