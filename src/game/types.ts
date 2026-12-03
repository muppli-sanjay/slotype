/** A half-open time range: occupies slots start..end-1 (end is exclusive). */
export type Slot = { start: number; end: number };

export type Booking = {
  id: string;
  title: string;
  /** Number of time slots the booking occupies. */
  duration: number;
  seats: number;
  /** Priority cards must finish by Level.priorityCutoff (if the level sets one). */
  priority?: boolean;
  /** Optional cards don't have to be placed to finish the level. */
  optional?: boolean;
};

export type Room = {
  id: string;
  name: string;
  capacity: number;
  /** Maintenance slots where nothing can be placed. */
  blocked: Slot[];
};

export type Level = {
  id: number;
  /** Short name shown on the level select screen and above the board. */
  title?: string;
  /** One-line hint about the rule this level introduces. */
  tip?: string;
  /** Total rows in the timetable (slots 0..slotCount-1). */
  slotCount: number;
  rooms: Room[];
  bookings: Booking[];
  moveLimit?: number;
  priorityCutoff?: number;
};

/** A booking that currently sits in the grid. */
export type Placement = { bookingId: string; roomId: string; start: number };

export type Action =
  | { type: "PLACE"; bookingId: string; roomId: string; start: number }
  | { type: "REMOVE"; bookingId: string }
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "RESET" };
