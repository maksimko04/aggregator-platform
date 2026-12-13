"use client";

import { useT } from "@/i18n";
import { IMAGE_ACCEPT, api, errorKey, fileUrl, upload } from "@/lib/api";
import styles from "./SubjectPhoto.module.scss";

export function SubjectPhoto({ subject, fileKey, onUploaded }: { subject: string; fileKey?: string; onUploaded: () => void }) {
  const t = useT();

  async function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      await api(`/subjects/photo?subject=${encodeURIComponent(subject)}`, upload(file));
      onUploaded();
    } catch (err) {
      alert(t(errorKey(err)));
    }
  }

  return (
    <label className={styles.photo} title={t("subject.changePhoto")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {fileKey ? <img src={fileUrl(fileKey)} alt="" /> : <span aria-hidden>📷</span>}
      <input className="visually-hidden" type="file" accept={IMAGE_ACCEPT} onChange={onChange} aria-label={t("subject.photoOf", { subject })} />
    </label>
  );
}
