import { describe, expect, it } from "bun:test";

import home from "kubai-icons/line/icons/home";
import { lineIconMarkup } from "kubai-icons/runtime";

import { stillIconMarkup } from "./icon-markup";

describe("stillIconMarkup", () => {
  it("drops the layers only the hover animation shows", () => {
    const still = stillIconMarkup(lineIconMarkup(home, {}));

    expect(still).not.toContain('opacity="0"');
    expect(still).not.toContain("<mask");
    expect(still).not.toContain("mask=");
    expect(still.match(/<path/gu)).toHaveLength(2);
  });

  it("keeps the masks that cut the filled shape", () => {
    const still = stillIconMarkup(lineIconMarkup(home, { variant: "fill" }));

    expect(still).toContain("<mask");
    expect(still).toContain('mask="url(#');
  });
});
