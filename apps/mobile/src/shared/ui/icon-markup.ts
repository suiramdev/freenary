const HIDDEN_LAYER = /<g data-l="[^"]*" opacity="0">.*?<\/g>/gu;
const EMPTY_MASK = /<mask id="(?<id>[^"]+)"[^>]*><rect [^>]*\/><\/mask>/gu;
const EMPTY_DEFS = "<defs></defs>";

export const stillIconMarkup = (markup: string): string => {
  const visible = markup.replaceAll(HIDDEN_LAYER, "");
  const masks = [...visible.matchAll(EMPTY_MASK)].flatMap(({ groups }) =>
    groups?.id === undefined ? [] : [groups.id]
  );

  let still = visible.replaceAll(EMPTY_MASK, "").replace(EMPTY_DEFS, "");

  for (const id of masks) {
    still = still.replaceAll(` mask="url(#${id})"`, "");
  }

  return still;
};
