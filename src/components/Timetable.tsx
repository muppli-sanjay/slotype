import type { CSSProperties } from "react";
import {
  describeBooking,
  hasOverlap,
  PLACEMENT_MESSAGES,
  slotLabel,
  type DropPreview,
  type Level,
  type Placement,
} from "../game";
import type { Rejection } from "./dnd";
import { DraggableBookingCard } from "./DraggableBookingCard";
import { DroppableCell } from "./DroppableCell";
import styles from "./Timetable.module.scss";

type TimetableProps = {
  level: Level;
  placements: readonly Placement[];
  /** The live green/red preview while dragging or choosing a spot. */
  preview?: DropPreview | null;
  /** The last rejected drop: flashes red and shakes. */
  rejection?: Rejection | null;
  selectedId?: string | null;
  onSelectCard?: (bookingId: string) => void;
};

type PreviewBoxProps = {
  preview: DropPreview;
  column: number;
  slotCount: number;
  /** Fading red flash after a rejected drop (instead of a live preview). */
  flash?: boolean;
};

/** The green/red box that covers the cells a card would occupy. */
function PreviewBox({ preview, column, slotCount, flash = false }: PreviewBoxProps) {
  const { result, start, duration } = preview;
  // Clamp so a card hanging past the bottom doesn't create extra grid rows.
  const rowEnd = Math.min(start + duration, slotCount);

  const classNames = [
    styles.preview,
    result.valid ? styles.previewValid : styles.previewInvalid,
    flash ? styles.flash : "",
  ].join(" ");

  return (
    <div
      className={classNames}
      style={{ gridColumn: column, gridRow: `${start + 2} / ${rowEnd + 2}` }}
      aria-hidden="true"
    >
      {result.valid ? "✓ Fits" : PLACEMENT_MESSAGES[result.reason]}
    </div>
  );
}

/**
 * Grid layout: column 1 = time labels, columns 2.. = rooms.
 * Row 1 = room headers, rows 2.. = time slots.
 */
export function Timetable({
  level,
  placements,
  preview = null,
  rejection = null,
  selectedId = null,
  onSelectCard,
}: TimetableProps) {
  const slots = Array.from({ length: level.slotCount }, (_, i) => i);

  // Column and row sizes come from CSS variables, so media queries can shrink them on phones.
  const gridStyle: CSSProperties = {
    gridTemplateColumns: `var(--time-col) repeat(${level.rooms.length}, minmax(var(--room-min), 1fr))`,
    gridTemplateRows: `auto repeat(${level.slotCount}, var(--row-height))`,
  };

  const previewRoomIndex = preview ? level.rooms.findIndex((r) => r.id === preview.roomId) : -1;
  const rejectionRoomIndex = rejection
    ? level.rooms.findIndex((r) => r.id === rejection.preview.roomId)
    : -1;

  return (
    <div className={styles.scroll}>
      <div className={styles.timetable} style={gridStyle} role="group" aria-label="Timetable">
        <div className={styles.corner} aria-hidden="true" />

        {level.rooms.map((room, roomIndex) => (
          <div
            key={room.id}
            className={styles.roomHeader}
            style={{ gridColumn: roomIndex + 2, gridRow: 1 }}
          >
            <strong>{room.name}</strong>
            <span className={styles.capacity}>{room.capacity} seats</span>
          </div>
        ))}

        {slots.map((slot) => (
          <div
            key={`time-${slot}`}
            className={styles.timeLabel}
            style={{ gridColumn: 1, gridRow: slot + 2 }}
          >
            {slotLabel(slot)}
          </div>
        ))}

        {level.rooms.flatMap((room, roomIndex) =>
          slots.map((slot) => (
            <DroppableCell
              key={`${room.id}-${slot}`}
              roomId={room.id}
              roomName={room.name}
              slot={slot}
              column={roomIndex + 2}
              blocked={hasOverlap({ start: slot, end: slot + 1 }, room.blocked)}
            />
          )),
        )}

        {placements.map((placement) => {
          const booking = level.bookings.find((b) => b.id === placement.bookingId);
          const roomIndex = level.rooms.findIndex((r) => r.id === placement.roomId);
          const room = level.rooms[roomIndex];
          if (!booking || !room) return null;

          return (
            <div
              // The key includes the position, so a moved card remounts and replays the snap animation.
              key={`${placement.bookingId}-${placement.roomId}-${placement.start}`}
              className={styles.placement}
              style={{
                gridColumn: roomIndex + 2,
                gridRow: `${placement.start + 2} / span ${booking.duration}`,
              }}
            >
              <DraggableBookingCard
                booking={booking}
                variant="grid"
                label={describeBooking(booking, { roomName: room.name, start: placement.start })}
                selected={selectedId === booking.id}
                onSelect={onSelectCard}
              />
            </div>
          );
        })}

        {preview && previewRoomIndex !== -1 && (
          <PreviewBox
            preview={preview}
            column={previewRoomIndex + 2}
            slotCount={level.slotCount}
          />
        )}

        {rejection && rejectionRoomIndex !== -1 && (
          // A new `key` each rejection restarts the CSS animation.
          <PreviewBox
            key={rejection.id}
            preview={rejection.preview}
            column={rejectionRoomIndex + 2}
            slotCount={level.slotCount}
            flash
          />
        )}
      </div>
    </div>
  );
}