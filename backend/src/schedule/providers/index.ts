import { ScheduleProvider } from "../provider";
import { lnuProvider } from "./lnu";
import { lpnuProvider } from "./lpnu";
import { tntuProvider } from "./tntu";

export const providers: ScheduleProvider[] = [lnuProvider, lpnuProvider, tntuProvider];

export function findProvider(id: string): ScheduleProvider | undefined {
  return providers.find((provider) => provider.id === id);
}
