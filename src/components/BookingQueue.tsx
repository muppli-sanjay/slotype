import { useDroppable } from "@dnd-kit/core";
import { describeBooking, type Booking } from "../game";
import { DraggableBookingCard } from "./DraggableBookingCard";
import { QUEUE_DROP_ID } from "./dnd";
import styles from "./BookingQueue.module.scss";

type BookingQueueProps = {
  bookings: readonly Booking[];
  placedIds: ReadonlySet<string>;
  selectedId?: string | null;
  onSelectCard?: (bookingId: string) => void;
};

/**
 * Booking requests still waiting to be placed.
 * The whole area is a drop target: drop a placed card here to un-place it.
 */
export function BookingQueue({
  bookings,
  placedIds,
  selectedId = null,
  onSelectCard,
}: BookingQueueProps) {
  const { setNodeRef, isOver } = useDroppable({ id: QUEUE_DROP_ID });
  const waiting = bookings.filter((b) => !placedIds.has(b.id));

  return (
    <div ref={setNodeRef} className={isOver ? `${styles.zone} ${styles.over}` : styles.zone}>
      {waiting.length === 0 ? (
        <p className={styles.empty}>All requests are placed! Drag a card back here to take it off.</p>
      ) : (
        <ul className={styles.queue} aria-label="Booking requests">
          {waiting.map((booking) => (
            <li key={booking.id} className={styles.item}>
              <DraggableBookingCard
                booking={booking}
                variant="queue"
                label={describeBooking(booking)}
                selected={selectedId === booking.id}
                onSelect={onSelectCard}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}