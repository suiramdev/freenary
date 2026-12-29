const RANGE_SEPARATOR = " – ";

export const formatDateRange = (
  format: Intl.DateTimeFormat,
  from: Date,
  to: Date
): string => {
  const { locale, timeZone, year } = format.resolvedOptions();
  const yearOf = new Intl.DateTimeFormat(locale, { timeZone, year: "numeric" });
  const isSameYear = yearOf.format(from) === yearOf.format(to);
  const start =
    year !== undefined && isSameYear
      ? new Intl.DateTimeFormat(locale, {
          day: "numeric",
          month: "short",
          timeZone,
        })
      : format;

  return `${start.format(from)}${RANGE_SEPARATOR}${format.format(to)}`;
};
