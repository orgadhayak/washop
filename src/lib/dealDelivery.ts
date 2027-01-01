export const deliveryWindow = "2–7 ימי עסקים";

// Use local dates, with the same cutoff and working days as Merchant Center.
export function estimatedDelivery(now: Date) {
  const local = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jerusalem", year: "numeric", month: "numeric", day: "numeric",
    hour: "numeric", hourCycle: "h23",
  }).formatToParts(now);
  const value = (part: string) => Number(local.find((entry) => entry.type === part)?.value);
  const date = new Date(Date.UTC(value("year"), value("month") - 1, value("day")));
  const isWorkingDay = () => date.getUTCDay() < 5;
  if (value("hour") >= 14) date.setUTCDate(date.getUTCDate() + 1);
  while (!isWorkingDay()) date.setUTCDate(date.getUTCDate() + 1);
  const format = new Intl.DateTimeFormat("he-IL", { timeZone: "UTC", dateStyle: "short" });
  const dates: string[] = [];
  for (let day = 1; day <= 7; day++) {
    do date.setUTCDate(date.getUTCDate() + 1);
    while (!isWorkingDay());
    if (day === 2 || day === 7) dates.push(format.format(date));
  }
  return dates.join(" – ");
}
