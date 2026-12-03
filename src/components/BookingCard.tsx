import type { Booking } from "../game";
import styles from "./BookingCard.module.scss";

type BookingCardProps = {
  booking: Booking;
  /** "queue": height scales with duration. "grid": fills the cells it spans. */
  variant: "queue" | "grid";
};

export function BookingCard({ booking, variant }: BookingCardProps) {
  const { title, duration, seats, priority } = booking;

  const classNames = [styles.card, priority ? styles.priority : ""].join(" ");

  // In the queue, a 2-slot card is twice as tall as a 1-slot card.
  const queueHeight =
    variant === "queue"
      ? { minHeight: `calc(var(--row-height) * ${duration})` }
      : undefined;

  const description = `${title}, ${duration} ${duration === 1 ? "slot" : "slots"}, ${seats} seats${
    priority ? ", priority" : ""
  }`;

  return (
    <article className={classNames} style={queueHeight} aria-label={description}>
      <p className={styles.title}>{title}</p>
      <p className={styles.meta}>
        <span>{duration}h</span>
        <span>{seats} seats</span>
        {priority && <span className={styles.badge}>★ Priority</span>}
      </p>
    </article>
  );
}