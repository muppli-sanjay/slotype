import { useDroppable } from "@dnd-kit/core";
import { slotLabel } from "../game";
import type { CellData } from "./dnd";
import styles from "./Timetable.module.scss";

type DroppableCellProps = {
  roomId: string;
  roomName: string;
  slot: number;
  /** Grid column (1 is the time labels, rooms start at 2). */
  column: number;
  blocked: boolean;
};

/** One grid cell that cards can be dropped on. */
export function DroppableCell({ roomId, roomName, slot, column, blocked }: DroppableCellProps) {
  const data: CellData = { kind: "cell", roomId, slot };
  const { setNodeRef } = useDroppable({ id: `cell-${roomId}-${slot}`, data });

  return (
    <div
      ref={setNodeRef}
      className={blocked ? `${styles.cell} ${styles.blocked}` : styles.cell}
      style={{ gridColumn: column, gridRow: slot + 2 }}
      aria-label={blocked ? `${roomName}, ${slotLabel(slot)}, maintenance` : undefined}
      aria-hidden={blocked ? undefined : true}
    />
  );
}