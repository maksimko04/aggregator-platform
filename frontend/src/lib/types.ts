export interface User {
  id: number;
  email: string;
  name: string;
  university: string | null;
  group: string | null;
  avatarKey: string | null;
}

export interface Lesson {
  subject: string;
  type: string | null;
  teacher: string | null;
  room: string | null;
  groupInfo: string | null;
}

export interface Slot {
  number: number;
  start: string;
  end: string;
  lessons: Lesson[];
}

export interface Day {
  date: string;
  slots: Slot[];
}

export interface University {
  id: string;
  name: string;
}

export interface Schedule {
  university: string;
  group: string;
  from: string;
  to: string;
  days: Day[];
}

export type SubjectPhotos = Record<string, string>;
