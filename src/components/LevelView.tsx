import { useEffect, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type Over,
} from "@dnd-kit/core";
import {
  PLACEMENT_MESSAGES,
  previewDrop,
  slotLabel,
  type Booking,
  type DropPreview,
  type Level,
  type Placement,
} from "../game";
import { BookingCard } from "./BookingCard";
import { BookingQueue } from "./BookingQueue";
import {
  QUEUE_DROP_ID,
  isCellData,
  type CellData,
  type PlacementTarget,
  type Rejection,
} from "./dnd";
import { PlacementPanel } from "./PlacementPanel";
import { Timetable } from "./Timetable";
import styles from "./LevelView.module.scss";

type LevelViewProps = {
  level: Level;
  placements: readonly Placement[];
  onPlace: (bookingId: string, roomId: string, start: number) => void;
  onRemove: (bookingId: string) => void;
  /** Freezes the board (level finished). */
  locked?: boolean;
    /** Replaces the default "Level 3: Title" heading (used by generated puzzles). */
  heading?: string;
};

/**
 * Our own status line (role="status") reports every result, so dnd-kit's default
 * "Picked up draggable item b1" announcements are switched off.
 */
const silentAnnouncements: Announcements = {
  onDragStart: () => undefined,
  onDragOver: () => undefined,
  onDragEnd: () => undefined,
  onDragCancel: () => undefined,
};

/** Reads the cell info from a drop target, or null if it isn't a grid cell. */
function getCellData(over: Over | null): CellData | null {
  const data = over?.data.current;
  return isCellData(data) ? data : null;
}

/** The text shown under the grid while dragging or after a drop. */
function statusText(preview: DropPreview | null, message: string): string {
  if (!preview) return message;
  const { result } = preview;
  return result.valid ? "Looks good. Drop to place." : PLACEMENT_MESSAGES[result.reason];
}

export function LevelView({ level, placements, onPlace, onRemove, locked = false, heading }: LevelViewProps) {
  const headingText = heading ?? `Level ${level.id}${level.title ? `: ${level.title}` : ""}`;
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dragPreview, setDragPreview] = useState<DropPreview | null>(null);
  const [rejection, setRejection] = useState<Rejection | null>(null);
  // Click / keyboard "choose a spot" panel
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [target, setTarget] = useState<PlacementTarget>({
    roomId: level.rooms[0]?.id ?? "",
    start: 0,
  });
  // Result text for the status line
  const [message, setMessage] = useState("");
  // After the panel closes we move focus back onto this card.
  const pendingFocusId = useRef<string | null>(null);

  const sensors = useSensors(
    // Mouse: drag starts after moving 5px, so plain clicks stay clicks.
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    // Touch: press and hold for 200ms, so normal swipes still scroll the page.
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
  );

  // Runs after every render; does nothing unless a focus move is pending.
  useEffect(() => {
    const id = pendingFocusId.current;
    if (id === null) return;
    pendingFocusId.current = null;
    document.querySelector<HTMLElement>(`[data-booking-id="${id}"]`)?.focus();
  });

  const placedIds = new Set(placements.map((p) => p.bookingId));
  const activeBooking = level.bookings.find((b) => b.id === activeId);

  // A finished level can't have a selection.
  const selection = locked ? null : selectedId;
  const selectedBooking = level.bookings.find((b) => b.id === selection);
  const selectionPreview = selectedBooking
    ? previewDrop(level, placements, selectedBooking.id, target.roomId, target.start)
    : null;

  // Show the drag preview if dragging, otherwise the panel's preview.
  const preview = dragPreview ?? selectionPreview;

  // ---- shared actions -------------------------------------------------

  function commitPlace(booking: Booking, roomId: string, start: number) {
    onPlace(booking.id, roomId, start);
    const roomName = level.rooms.find((r) => r.id === roomId)?.name ?? roomId;
    setMessage(`Placed ${booking.title} in ${roomName} at ${slotLabel(start)}.`);
  }

  function commitRemove(booking: Booking) {
    onRemove(booking.id);
    setMessage(`Took ${booking.title} off the grid.`);
  }

  function closePanel(focusBookingId: string) {
    pendingFocusId.current = focusBookingId;
    setSelectedId(null);
  }

  // ---- click / keyboard panel -----------------------------------------

  function handleSelect(bookingId: string) {
    if (locked) return;
    if (bookingId === selection) {
      closePanel(bookingId); // clicking the chosen card again closes the panel
      return;
    }
    const placed = placements.find((p) => p.bookingId === bookingId);
    setSelectedId(bookingId);
    setTarget(
      placed
        ? { roomId: placed.roomId, start: placed.start }
        : { roomId: level.rooms[0]?.id ?? "", start: 0 },
    );
    setMessage("");
  }

  function handleConfirm() {
    if (!selectedBooking || !selectionPreview?.result.valid) return;
    commitPlace(selectedBooking, target.roomId, target.start);
    closePanel(selectedBooking.id);
  }

  function handleRemoveSelected() {
    if (!selectedBooking) return;
    commitRemove(selectedBooking);
    closePanel(selectedBooking.id);
  }

  // ---- dragging -------------------------------------------------------

  function resetDrag() {
    setActiveId(null);
    setDragPreview(null);
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
    setSelectedId(null);
    setRejection(null);
    setMessage("");
  }

  function handleDragOver(event: DragOverEvent) {
    const cell = getCellData(event.over);
    setDragPreview(
      cell ? previewDrop(level, placements, String(event.active.id), cell.roomId, cell.slot) : null,
    );
  }

  function handleDragEnd(event: DragEndEvent) {
    const bookingId = String(event.active.id);
    const booking = level.bookings.find((b) => b.id === bookingId);
    const { over } = event;

    if (booking) {
      if (over?.id === QUEUE_DROP_ID) {
        // Dropped back on the queue: un-place it (only matters if it was on the grid).
        if (placedIds.has(bookingId)) commitRemove(booking);
      } else {
        const cell = getCellData(over);
        if (cell) {
          const drop = previewDrop(level, placements, bookingId, cell.roomId, cell.slot);
          if (drop) {
            const { result } = drop;
            if (result.valid) {
              commitPlace(booking, cell.roomId, cell.slot);
            } else {
              // Invalid: nothing changes, the card goes back, the spot flashes red.
              setMessage(PLACEMENT_MESSAGES[result.reason]);
              setRejection((previous) => ({ id: (previous?.id ?? 0) + 1, preview: drop }));
            }
          }
        }
      }
    }
    resetDrag();
  }

  return (
    <section className={styles.level} aria-label={headingText}>
      <header className={styles.header}>
        <div>
          <h2>{headingText}</h2>
          {level.tip && <p className={styles.tip}>{level.tip}</p>}
        </div>
      </header>

      <DndContext
        sensors={locked ? [] : sensors}
        collisionDetection={pointerWithin}
        accessibility={{ announcements: silentAnnouncements }}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={resetDrag}
      >
        <Timetable
          level={level}
          placements={placements}
          preview={preview}
          rejection={rejection}
          selectedId={selection}
          onSelectCard={handleSelect}
        />

        <p className={styles.status} role="status">
          {statusText(dragPreview, message)}
        </p>

        {selectedBooking && (
          <PlacementPanel
            key={selectedBooking.id}
            level={level}
            booking={selectedBooking}
            isPlaced={placedIds.has(selectedBooking.id)}
            target={target}
            preview={selectionPreview}
            onTargetChange={setTarget}
            onConfirm={handleConfirm}
            onRemove={handleRemoveSelected}
            onCancel={() => closePanel(selectedBooking.id)}
          />
        )}

        <h3>Booking requests</h3>
        <p className={styles.hint}>
          Drag a card onto the grid, or click it (or press Enter on it) to pick a spot from a menu.
        </p>
        <BookingQueue
          bookings={level.bookings}
          placedIds={placedIds}
          selectedId={selection}
          onSelectCard={handleSelect}
        />

        {/* The floating copy of the card that follows the pointer. */}
        <DragOverlay dropAnimation={null}>
          {activeBooking ? (
            <div className={styles.overlay}>
              <BookingCard booking={activeBooking} variant="queue" />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </section>
  );
}