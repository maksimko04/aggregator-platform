import { fileUrl } from "@/lib/api";
import { User } from "@/lib/types";
import styles from "./Avatar.module.scss";

export function Avatar({ user, size }: { user: User; size: number }) {
  const style = { width: size, height: size, fontSize: size / 2.2 };
  // eslint-disable-next-line @next/next/no-img-element
  if (user.avatarKey) return <img className={styles.avatar} style={style} src={fileUrl(user.avatarKey)} alt="" />;
  return (
    <span className={styles.avatar} style={style} aria-hidden>
      {user.name[0]?.toUpperCase()}
    </span>
  );
}
