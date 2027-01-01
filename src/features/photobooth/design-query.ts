import { decors } from "./decor";
import { layouts } from "./layouts";
import { looks } from "./looks";
import { papers } from "./papers";
import { designFor, styles, type Design } from "./styles";

export const CAPTION_MAX = 40;

/** Link to the studio with a design in the address, so designs can be shared and bookmarked. */
export function studioHref(design: Partial<Design>): string {
  const query = new URLSearchParams();
  for (const [param, key] of [
    ["style", "styleId"],
    ["frame", "frameId"],
    ["layout", "layoutId"],
    ["paper", "paper"],
    ["decor", "decor"],
    ["filter", "look"],
    ["caption", "caption"],
  ] as const) {
    if (design[key]) query.set(param, design[key]);
  }
  return `/studio?${query}`;
}

const pick = <T extends string>(options: readonly { id: T }[], value: string | null): T | undefined =>
  options.find((o) => o.id === value)?.id;

/** Reads a design from the address. Anything unknown is ignored; null means nothing to apply. */
export function designFromQuery(query: URLSearchParams): Design | null {
  const styleId = pick(styles, query.get("style"));
  if (!styleId) return null;
  const design = designFor(styleId, query.get("frame") ?? undefined);
  const paper = query.get("paper");
  return {
    ...design,
    frameId: query.has("paper") && !query.has("frame") ? "" : design.frameId,
    layoutId: pick(layouts, query.get("layout")) ?? design.layoutId,
    paper: paper && /^#[0-9a-f]{6}$/i.test(paper) ? paper : (pick(papers, paper) ?? design.paper),
    decor: pick(decors, query.get("decor")) ?? design.decor,
    look: pick(looks, query.get("filter")) ?? design.look,
    caption: (query.get("caption") ?? "").slice(0, CAPTION_MAX),
  };
}
