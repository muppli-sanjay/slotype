import type { DropPreview } from "../game";

/** Drop-target id of the booking queue area. */
export const QUEUE_DROP_ID = "queue";

/** Data attached to every grid cell so a drop knows where it landed. */
export type CellData = { kind: "cell"; roomId: string; slot: number };

/** Type guard: checks an unknown value at runtime and narrows it to CellData. */
export function isCellData(value: unknown): value is CellData {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    candidate.kind === "cell" &&
    typeof candidate.roomId === "string" &&
    typeof candidate.slot === "number"
  );
}

/** The spot chosen in the "choose a spot" panel (keyboard, click and touch placement). */
export type PlacementTarget = { roomId: string; start: number };

/** A rejected drop. `id` changes every time so the red flash animation restarts. */
export type Rejection = { id: number; preview: DropPreview };