import { describe, expect, it } from "bun:test";

import { nativeMenuActions, pressMenuAction } from "./menu-actions";

describe("nativeMenuActions", () => {
  it("runs the action a section holds", () => {
    const pressed: string[] = [];
    const press = (label: string) => ({
      label,
      onPress: () => {
        pressed.push(label);
      },
    });

    const entries = [
      press("Any"),
      { actions: [press("Groceries"), press("Health")], title: "Spending" },
    ];

    const [, section] = nativeMenuActions(entries);

    pressMenuAction(entries, section?.subactions?.[1]?.id ?? "");

    expect(section?.displayInline).toBe(true);
    expect(pressed).toEqual(["Health"]);
  });
});
