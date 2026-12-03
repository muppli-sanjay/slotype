import type { Placement } from "../game";

/**
 * One valid solution per level (start slot 0 = 09:00, 1 = 10:00, ...).
 * Tests replay these, and they double as a cheat sheet for checking the UI.
 */
export const solutions: Readonly<Record<number, readonly Placement[]>> = {
  1: [
    { bookingId: "b1", roomId: "hall", start: 0 }, // Assembly rehearsal
    { bookingId: "b2", roomId: "hall", start: 1 }, // Quiz club finals
    { bookingId: "b3", roomId: "hall", start: 2 }, // Dance club, again
    { bookingId: "b4", roomId: "hall", start: 3 }, // Tea break
  ],
  2: [
    { bookingId: "b1", roomId: "hall", start: 0 }, // Annual day rehearsal
    { bookingId: "b2", roomId: "hall", start: 3 }, // Drama club finals
    { bookingId: "b3", roomId: "hall", start: 5 }, // Lunch with the sponsors
  ],
  3: [
    { bookingId: "b1", roomId: "hall", start: 0 }, // Rangoli setup crew
    { bookingId: "b2", roomId: "hall", start: 2 }, // Mime troupe
    { bookingId: "b3", roomId: "hall", start: 4 }, // Photo booth testing
    { bookingId: "b4", roomId: "hall", start: 5 }, // Volunteer briefing
    { bookingId: "b5", roomId: "hall", start: 6 }, // Samosa logistics
  ],
  4: [
    { bookingId: "b1", roomId: "hall", start: 0 }, // Inauguration speech
    { bookingId: "b2", roomId: "hall", start: 3 }, // Cultural night rehearsal
    { bookingId: "b3", roomId: "class", start: 0 }, // Poster painting
    { bookingId: "b4", roomId: "class", start: 2 }, // Coding contest prep
    { bookingId: "b5", roomId: "class", start: 4 }, // Debate warm-up
  ],
  5: [
    { bookingId: "b1", roomId: "hall", start: 0 }, // Stage setup
    { bookingId: "b2", roomId: "hall", start: 4 }, // Sound check
    { bookingId: "b3", roomId: "class", start: 0 }, // Banner making
    { bookingId: "b4", roomId: "class", start: 2 }, // Treasure hunt planning
    { bookingId: "b5", roomId: "class", start: 4 }, // Lost and found desk
  ],
  6: [
    { bookingId: "b1", roomId: "hall", start: 0 }, // Principal needs the hall
    { bookingId: "b2", roomId: "hall", start: 2 }, // Dance club, again
    { bookingId: "b3", roomId: "hall", start: 5 }, // Chai stall inventory
    { bookingId: "b4", roomId: "class", start: 0 }, // Robotics demo
    { bookingId: "b5", roomId: "class", start: 2 }, // Quiet study group
    { bookingId: "b6", roomId: "class", start: 4 }, // Lost ID card enquiry
  ],
  7: [
    { bookingId: "b1", roomId: "hall", start: 0 }, // Welcome speech
    { bookingId: "b2", roomId: "hall", start: 3 }, // Orchestra tuning
    { bookingId: "b3", roomId: "hall", start: 5 }, // Chief guest arrival
    { bookingId: "b4", roomId: "seminar", start: 0 }, // Workshop on nothing
    { bookingId: "b5", roomId: "seminar", start: 3 }, // Sketching meetup
    { bookingId: "b6", roomId: "seminar", start: 5 }, // Water cooler summit
  ],
  8: [
    { bookingId: "b1", roomId: "hall", start: 0 }, // Stage crew call
    { bookingId: "b2", roomId: "hall", start: 4 }, // Band soundcheck
    { bookingId: "b3", roomId: "lab", start: 1 }, // Chief guest rehearsal (priority)
    { bookingId: "b4", roomId: "lab", start: 3 }, // Hackathon kickoff
    { bookingId: "b5", roomId: "lab", start: 5 }, // Printer troubles
  ],
  9: [
    { bookingId: "b1", roomId: "hall", start: 0 }, // Grand opening speech
    { bookingId: "b2", roomId: "hall", start: 3 }, // Fashion show lineup
    { bookingId: "b3", roomId: "lab", start: 3 }, // Hackathon demos
    { bookingId: "b4", roomId: "lab", start: 0 }, // Photography walk briefing
    { bookingId: "b5", roomId: "studio", start: 0 }, // Emcee rehearsal (priority)
    { bookingId: "b6", roomId: "studio", start: 3 }, // Poetry open mic
  ],
  10: [
    { bookingId: "b1", roomId: "hall", start: 4 }, // Fest inauguration
    { bookingId: "b2", roomId: "hall", start: 0 }, // Chief guest keynote
    { bookingId: "b3", roomId: "lab", start: 1 }, // Judges briefing (priority)
    { bookingId: "b4", roomId: "lab", start: 4 }, // Inter-college quiz
    { bookingId: "b5", roomId: "lab", start: 7 }, // Sponsor meet and greet
    { bookingId: "b6", roomId: "green", start: 0 }, // Volunteer huddle
    { bookingId: "b7", roomId: "green", start: 3 }, // Lost property tribunal
    { bookingId: "b8", roomId: "green", start: 6 }, // Cake cutting committee
  ],
};