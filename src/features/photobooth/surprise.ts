import { decors } from "./decor";
import { letterings } from "./lettering";
import { looks } from "./looks";
import { papers } from "./papers";
import type { Design } from "./styles";

/** A random mix that always changes the paper. Inks follow the paper, so any pairing stays readable. */
export function surprise(current: Design, random: () => number = Math.random) {
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)];
  return {
    paper: pick(papers.filter((p) => p.id !== current.paper)).id,
    decor: pick(decors).id,
    look: pick(looks).id,
    lettering: pick(letterings).id,
    radius: pick([0, 6, 14, 26, 40]),
  } satisfies Partial<Design>;
}
