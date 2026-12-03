import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import { PLACEMENT_MESSAGES, slotLabel, type Booking, type DropPreview, type Level } from "../game";
import type { PlacementTarget } from "./dnd";
import styles from "./PlacementPanel.module.scss";

type PlacementPanelProps = {
  level: Level;
  booking: Booking;
  isPlaced: boolean;
  target: PlacementTarget;
  /** Verdict for the chosen spot (same validation as dragging). */
  preview: DropPreview | null;
  onTargetChange: (target: PlacementTarget) => void;
  onConfirm: () => void;
  onRemove: () => void;
  onCancel: () => void;
};

/**
 * A form for placing or moving a card without dragging.
 * Works with a keyboard, a screen reader, a mouse click or a tap.
 */
export function PlacementPanel({
  level,
  booking,
  isPlaced,
  target,
  preview,
  onTargetChange,
  onConfirm,
  onRemove,
  onCancel,
}: PlacementPanelProps) {
  const roomSelectId = useId();
  const startSelectId = useId();
  const roomSelectRef = useRef<HTMLSelectElement>(null);

  // Move keyboard focus into the panel when it opens.
  useEffect(() => {
    roomSelectRef.current?.focus();
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      onCancel();
    }
  }

  const verdict = preview?.result;
  const valid = verdict?.valid === true;
  const verdictText = !verdict
    ? ""
    : verdict.valid
      ? "This spot works."
      : PLACEMENT_MESSAGES[verdict.reason];

  const slots = Array.from({ length: level.slotCount }, (_, slot) => slot);

  return (
    <section className={styles.panel} aria-label="Choose a spot" onKeyDown={handleKeyDown}>
      <h3 className={styles.title}>
        {isPlaced ? "Move" : "Place"}: {booking.title}
      </h3>

      <div className={styles.fields}>
        <div className={styles.field}>
          <label htmlFor={roomSelectId}>Room</label>
          <select
            id={roomSelectId}
            ref={roomSelectRef}
            value={target.roomId}
            onChange={(event) => onTargetChange({ ...target, roomId: event.target.value })}
          >
            {level.rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name} ({room.capacity} seats)
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor={startSelectId}>Start time</label>
          <select
            id={startSelectId}
            value={target.start}
            onChange={(event) => onTargetChange({ ...target, start: Number(event.target.value) })}
          >
            {slots.map((slot) => (
              <option key={slot} value={slot}>
                {slotLabel(slot)} to {slotLabel(slot + booking.duration)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className={`${styles.verdict} ${valid ? styles.ok : styles.bad}`} role="status">
        {verdictText}
      </p>

      <div className={styles.actions}>
        <button type="button" className="btn" onClick={onConfirm} disabled={!valid}>
          {isPlaced ? "Move here" : "Place here"}
        </button>
        {isPlaced && (
          <button type="button" className="btn" onClick={onRemove}>
            Take off the grid
          </button>
        )}
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </section>
  );
}