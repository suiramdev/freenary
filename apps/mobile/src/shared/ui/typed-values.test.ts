import { expect, test } from "bun:test";

import { isTyped } from "./typed-values";

test("a render that lags behind the keyboard is not an outside change", () => {
  const typed = ["", "S", "Su", "Sum"];

  expect(isTyped(typed, "S")).toBe(true);
  expect(isTyped(typed, "Sum")).toBe(true);
  expect(typed).toEqual(["Sum"]);
});

test("a value nobody typed comes from outside", () => {
  expect(isTyped(["Sum"], "Winter")).toBe(false);
});
