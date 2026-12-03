export const appInfo = {
  name: "Slotype",
  tagline: "Every Slot. One Perfect Fit.",
  description:
    "Slotype is a campus room-booking puzzle game. You are the coordinator before the college fest: drag booking requests into a timetable of rooms and time slots without clashes, seat overflows or maintenance conflicts. It has ten hand-designed levels, a Daily Puzzle and endless practice puzzles.",
  purpose:
    "Built to turn the real rules of campus resource booking (no overlaps, seat limits, blocked slots, priorities) into something you can play, and to show how those rules can be written as small, testable pieces of code.",
};

export const nameMeaning = [
  {
    part: "Slot",
    text: "A time slot is the unit of everything: each row of the timetable is a window you can fill or waste.",
  },
  {
    part: "Type",
    text: "Every booking has its own type: a length, a seat count and sometimes a priority flag. Each type has a place where it fits.",
  },
];

export const author = {
  name: "Mupplisanjay P",
  role: "Full-stack developer",
  bio: "Designed and built Slotype end to end: the pure TypeScript game engine (placement rules, undo/redo reducer), the level generator and backtracking solver, and the React interface with drag and drop, accessibility, dark mode and automated tests.",
};

export const techStack = [
  "React 18 with Vite for a fast single-page frontend",
  "TypeScript in strict mode, with no any",
  "State with useReducer and Context, no Redux",
  "dnd-kit for drag and drop, plus a keyboard and touch friendly placement panel",
  "SCSS and CSS Modules with light and dark themes",
  "A seeded level generator and a backtracking solver that counts solutions",
  "Vitest and React Testing Library, including a test that replays a solution for every level",
  "Progress saved in localStorage, deployed as a static site on Cloudflare Pages",
];

export const features = [
  "Drag a card into the timetable with a live green or red preview and the reason it fails",
  "Place cards without dragging, using a keyboard, a screen reader or a tap",
  "Overlap, seat capacity, maintenance slots, priority cutoff and move limit rules",
  "Undo, redo, reset, a move counter and a timer",
  "One to three stars per level, saved in your browser",
  "Ten hand-designed levels, each adding one new rule",
  "A Daily Puzzle that is the same for everyone, with a shareable result",
  "Practice puzzles at Easy, Medium and Hard, generated so they are always solvable",
  "Light, dark and auto themes, and a layout that works on phones",
];

export const contact = {
  name: "Mupplisanjay P",
  github: "https://github.com/muppli-sanjay",
  email: "mupplisanjay03@gmail.com",
  linkedin: "https://www.linkedin.com/in/mupplisanjay-p03",
};