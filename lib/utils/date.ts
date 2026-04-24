const DISPLAY_LOCALE = "id-ID";
const WIB_TIME_ZONE = "Asia/Jakarta";

export function formatDisplayDate(input: string) {
  return new Intl.DateTimeFormat(DISPLAY_LOCALE, {
    timeZone: WIB_TIME_ZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(input));
}

export function formatMatchDateWib(input: string) {
  return `${formatDisplayDate(input)} WIB`;
}

export function normalizeDateKey(input: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: WIB_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(input));
}
