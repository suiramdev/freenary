interface Typed {
  readonly type: string;
}

const STAT = "stat";

export const widgetRows = <Widget extends Typed>(
  widgets: readonly Widget[]
): Widget[][] => {
  const rows: Widget[][] = [];

  for (const widget of widgets) {
    const row = rows.at(-1);

    if (widget.type === STAT && row?.length === 1 && row[0]?.type === STAT) {
      row.push(widget);
    } else {
      rows.push([widget]);
    }
  }

  return rows;
};
