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

export interface ScheduleProvider {
  id: string;
  name: string;
  getSchedule(group: string, from: Date, to: Date): Promise<Day[]>;
  searchGroups(query: string): Promise<string[]>;
}
