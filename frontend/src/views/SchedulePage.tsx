"use client";

import Link from "next/link";
import { useState } from "react";
import { SubjectPhoto } from "@/components/SubjectPhoto";
import { useUser } from "@/components/UserProvider";
import { useLocale, useT } from "@/i18n";
import { Schedule, SubjectPhotos } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";
import styles from "./SchedulePage.module.scss";

function weekdayName(date: string, locale: string) {
  const name = new Date(date).toLocaleDateString(locale, { weekday: "long", timeZone: "UTC" });
  return name[0].toUpperCase() + name.slice(1);
}

function formatDate(date: string, locale: string) {
  return new Date(date).toLocaleDateString(locale, { timeZone: "UTC" });
}

function scheduleUrl(university: string, group: string, week: number) {
  const params = new URLSearchParams({ university, group, week: String(week) });
  return `/schedule?${params}`;
}

const NoSelectedGroup = () => {
  const t = useT();
  return (<div className = {styles.noSelectedGroup}>
    <p>
      {t("schedule.noGroup")} <Link href="/profile">{t("profile.link")}</Link>
    </p>
  </div>);
}

export default function SchedulePage() {
  const { user } = useUser();
  const t = useT();
  const locale = useLocale();
  const [week, setWeek] = useState(0);
  const hasScheduleSource = Boolean(user.university && user.group);
  const schedule = useFetch<Schedule>(user.university && user.group ? scheduleUrl(user.university, user.group, week) : null);
  const photos = useFetch<SubjectPhotos>("/subjects/photos");

  if (!hasScheduleSource) {
    return (<NoSelectedGroup/>)
  }

  const today = new Date().toLocaleDateString("en-CA");
  const days = schedule.data?.days.filter((day) => day.slots.length > 0);

  return (
    <>
      <div className="toolbar">
        <h1>{t("schedule.title")} · {user.group}</h1>
        <button onClick={() => setWeek(week - 1)} aria-label={t("schedule.prevWeek")}>←</button>
        <button onClick={() => setWeek(0)} disabled={week === 0}>{t("schedule.today")}</button>
        <button onClick={() => setWeek(week + 1)} aria-label={t("schedule.nextWeek")}>→</button>
      </div>

      {schedule.data && <p className="muted">{formatDate(schedule.data.from, locale)} – {formatDate(schedule.data.to, locale)}</p>}
      {schedule.loading && <p className="muted">{t("common.loading")}</p>}
      {schedule.error && <p className="error">{t(`error.${schedule.error}`)}</p>}
      {days?.length === 0 && <p>{t("schedule.empty")}</p>}

      {days?.map((day) => (
        <section key={day.date} className={day.date === today ? `card ${styles.today}` : "card"}>
          <h2>
            {weekdayName(day.date, locale)} <small className="muted">{formatDate(day.date, locale)}</small>
          </h2>
          {day.slots.map((slot) => (
            <div key={slot.number} className={styles.slot}>
              <div className={styles.slotTime}>
                <b>{slot.number}</b>
                <span>{slot.start}</span>
                <span className="muted">{slot.end}</span>
              </div>
              <div className={styles.slotLessons}>
                {slot.lessons.map((lesson, i) => (
                  <div key={i} className={styles.lesson}>
                    <SubjectPhoto subject={lesson.subject} fileKey={photos.data?.[lesson.subject]} onUploaded={photos.reload} />
                    <div>
                      <b>{lesson.subject}</b> {lesson.type && <span className={styles.badge}>{lesson.type}</span>}
                      <div className="muted">{[lesson.teacher, lesson.room, lesson.groupInfo].filter(Boolean).join(" · ")}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
