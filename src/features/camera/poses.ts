import type { Message } from "@/i18n/translate";

export const poses: readonly Message[] = [
  "Peace sign next to your eye",
  "Make a finger heart",
  "Puff up your cheeks",
  "Chin on both hands",
  "Look away and laugh",
  "Your most surprised face",
  "Wink at the camera",
  "Cat paws up",
  "Frame your face with your hands",
  "Blow a kiss",
  "Serious, like an ID photo",
  "Stick out your tongue",
  "Cover one eye",
  "Superhero pose",
  "Pretend you're on the phone",
  "Silly face, no holding back",
];

/** The same poses in a random order, so that a session never repeats one. */
export function shufflePoses(random: () => number = Math.random): Message[] {
  const list = [...poses];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
