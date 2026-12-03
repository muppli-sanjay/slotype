/** The timetable day starts at 09:00; each slot is one hour. */
const DAY_START_HOUR = 9;

/** Clock label for the start of a slot, e.g. slot 0 -> "09:00". */
export function slotLabel(slot: number): string {
  const hour = DAY_START_HOUR + slot;
  return `${String(hour).padStart(2, "0")}:00`;
}