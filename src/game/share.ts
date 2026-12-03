import { formatDateKey, type DateKey } from "./daily";
import { formatDuration } from "./duration";
import type { Level, Placement } from "./types";

// One colored square per card (cycling), so the shared grid shows the layout without titles.
const CARD_SQUARES = ["🟦", "🟩", "🟨", "🟧", "🟪", "🟥", "🟫"] as const;
const EMPTY = "⬜";
const BLOCKED = "⬛";

export type ShareInfo = {
  level: Level;
  placements: readonly Placement[];
  dateKey: DateKey;
  stars: number;
  moves: number;
  seconds: number;
};

/** Wordle-style result text: a header, the score line, and the timetable as emoji squares (rows = time, columns = rooms). */
export function buildShareText({ level, placements, dateKey, stars, moves, seconds }: ShareInfo): string {
  const rows: string[] = [];
  for (let slot = 0; slot < level.slotCount; slot++) {
    let row = "";
    for (const room of level.rooms) {
      const placement = placements.find((p) => {
        const booking = level.bookings.find((b) => b.id === p.bookingId);
        return booking !== undefined && p.roomId === room.id && slot >= p.start && slot < p.start + booking.duration;
      });
      if (placement) {
        const index = level.bookings.findIndex((b) => b.id === placement.bookingId);
        row += CARD_SQUARES[index % CARD_SQUARES.length] ?? EMPTY;
      } else if (room.blocked.some((b) => slot >= b.start && slot < b.end)) {
        row += BLOCKED;
      } else {
        row += EMPTY;
      }
    }
    rows.push(row);
  }

  const starText = `${"★".repeat(stars)}${"☆".repeat(3 - stars)}`;
  return [
    `Slotype ${formatDateKey(dateKey)}`,
    `${starText} · ${moves} moves · ${formatDuration(seconds)}`,
    "",
    ...rows,
  ].join("\n");
}
