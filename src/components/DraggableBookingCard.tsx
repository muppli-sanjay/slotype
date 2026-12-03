import { useDraggable } from "@dnd-kit/core";
import type { KeyboardEvent } from "react";
import type { Booking } from "../game";
import { BookingCard } from "./BookingCard";
import styles from "./DraggableBookingCard.module.scss";

type DraggableBookingCardProps = {
  booking: Booking;
  variant: "queue" | "grid";
  /** Full spoken description (see describeBooking). */
  label: string;
  /** True while this card is chosen in the placement panel. */
  selected?: boolean;
  /** Called on click, tap, Enter or Space. */
  onSelect?: (bookingId: string) => void;
};

/**
 * A card that can be dragged (mouse or touch) or chosen (click, tap, Enter, Space).
 * The booking id is the draggable id.
 */
export function DraggableBookingCard({
  booking,
  variant,
  label,
  selected = false,
  onSelect,
}: DraggableBookingCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: booking.id });

  const classNames = [
    styles.draggable,
    isDragging ? styles.dragging : "",
    selected ? styles.selected : "",
  ].join(" ");

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault(); // stop Space from scrolling the page
      onSelect?.(booking.id);
    }
  }

  return (
    <div
      ref={setNodeRef}
      className={classNames}
      data-booking-id={booking.id}
      {...attributes}
      {...listeners}
      // Keyboard dragging is replaced by the placement panel, so hide dnd-kit's
      // "draggable" wording and its keyboard instructions from screen readers.
      aria-roledescription={undefined}
      aria-describedby={undefined}
      aria-label={label}
      aria-pressed={selected}
      onClick={() => onSelect?.(booking.id)}
      onKeyDown={handleKeyDown}
    >
      <BookingCard booking={booking} variant={variant} />
    </div>
  );
}