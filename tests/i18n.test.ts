import { describe, expect, it } from "vitest";
import { id } from "@/i18n/id";
import { toLocale, translator, type Message } from "@/i18n/translate";

const slots = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe("translations", () => {
  it("fill in the same values in both languages", () => {
    for (const [english, indonesian] of Object.entries(id)) {
      expect(indonesian.trim(), english).not.toBe("");
      expect(slots(indonesian), english).toEqual(slots(english));
    }
  });
  it("use Indonesian unless English was chosen", () => {
    expect(["id", "en", undefined, "fr"].map(toLocale)).toEqual(["id", "en", "id", "id"]);
    expect(translator("id")("Hi, {name}", { name: "Ana" })).toBe("Hai, Ana");
    expect(translator("en")("Take {n} photos" satisfies Message, { n: 4 })).toBe("Take 4 photos");
  });
});
