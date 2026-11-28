import { useMemo, useRef, useState, type KeyboardEvent } from "react";

import { cn } from "@freenary/ui/lib/utils";
import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";

import type { UpcomingPayment } from "@/entities/recurring";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { formatCurrency } from "@/shared/lib/format-currency";
import type { CalendarDay } from "../model/recurring";

const MAX_VISIBLE_ENTRIES = 2;

interface RecurringCalendarProps {
  currency: string;
  days: CalendarDay[];
  month: number;
  onMonthChange: (year: number, month: number) => void;
  onOpenPayment: (payment: UpcomingPayment) => void;
  year: number;
}

function weekdayLabels(firstDay: number): string[] {
  const base = new Date(2026, 0, 4);
  const offset = firstDay % 7;
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(base);
    date.setDate(base.getDate() + offset + index);
    return new Intl.DateTimeFormat(getLocale(), { weekday: "short" }).format(
      date,
    );
  });
}

export function RecurringCalendar({
  currency,
  days,
  month,
  onMonthChange,
  onOpenPayment,
  year,
}: RecurringCalendarProps) {
  const locale = getLocale();
  const firstDay = new Intl.Locale(locale).weekInfo?.firstDay ?? 1;
  const monthStart = new Date(year, month, 1);
  const leadingBlanks = (monthStart.getDay() - firstDay + 7) % 7;
  const labels = useMemo(() => weekdayLabels(firstDay), [firstDay, locale]);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const dayRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = selectedDay === null ? null : days[selectedDay - 1] ?? null;
  const hasPayments = days.some((day) => day.payments.length > 0);

  function moveMonth(delta: number): void {
    const next = new Date(year, month + delta, 1);
    onMonthChange(next.getFullYear(), next.getMonth());
  }

  function handleDayKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ): void {
    const moves: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    const move = moves[event.key];
    if (move === undefined) return;
    event.preventDefault();
    const target = index + move;
    if (target >= 0 && target < days.length) {
      dayRefs.current[target]?.focus();
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          className="rounded-md p-1 hover:bg-accent"
          onClick={() => moveMonth(-1)}
          aria-label={m.ui_previous_month()}
        >
          <RiArrowLeftSLine className="size-5" />
        </button>
        <h2 className="font-semibold">
          {new Intl.DateTimeFormat(locale, {
            month: "long",
            year: "numeric",
          }).format(monthStart)}
        </h2>
        <button
          type="button"
          className="rounded-md p-1 hover:bg-accent"
          onClick={() => moveMonth(1)}
          aria-label={m.ui_next_month()}
        >
          <RiArrowRightSLine className="size-5" />
        </button>
      </div>

      {hasPayments ? (
        <>
          <div className="hidden sm:block">
            <div className="grid grid-cols-7 gap-1">
              {labels.map((label) => (
                <div
                  key={label}
                  className="pb-1 text-center text-xs text-muted-foreground"
                >
                  {label}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: leadingBlanks }, (_, index) => (
                <div key={`blank-${index}`} aria-hidden="true" />
              ))}
              {days.map((day, index) => (
                <button
                  key={day.date.toISOString()}
                  ref={(element) => {
                    dayRefs.current[index] = element;
                  }}
                  type="button"
                  onClick={() => setSelectedDay(day.date.getDate())}
                  onKeyDown={(event) => handleDayKeyDown(event, index)}
                  aria-pressed={selectedDay === day.date.getDate()}
                  className={cn(
                    "flex min-h-24 flex-col items-start gap-0.5 rounded-md border p-1.5 text-left",
                    selectedDay === day.date.getDate() &&
                      "border-primary ring-1 ring-primary",
                    day.isNegative && "border-destructive/50",
                  )}
                >
                  <span className="text-xs font-medium">
                    {day.date.getDate()}
                  </span>
                  {day.payments
                    .slice(0, MAX_VISIBLE_ENTRIES)
                    .map((payment) => (
                      <span
                        key={payment.id}
                        className="w-full truncate text-xs"
                        title={payment.label}
                      >
                        {payment.label} ·{" "}
                        {formatCurrency(payment.reportingAmountMinor, currency)}
                      </span>
                    ))}
                  {day.payments.length > MAX_VISIBLE_ENTRIES && (
                    <span className="text-xs text-muted-foreground">
                      {m.budget_recurring_calendar_more({
                        count: day.payments.length - MAX_VISIBLE_ENTRIES,
                      })}
                    </span>
                  )}
                  {day.balanceMinor !== null && (
                    <span className="mt-auto text-xs text-muted-foreground">
                      {m.budget_recurring_forecast_balance()}{" "}
                      {formatCurrency(day.balanceMinor, currency)}
                    </span>
                  )}
                  {day.isNegative && (
                    <span className="text-xs font-medium text-destructive">
                      {m.budget_recurring_calendar_negative()}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <ul className="flex flex-col gap-1 sm:hidden">
            {days
              .filter((day) => day.payments.length > 0)
              .map((day) => (
                <li
                  key={day.date.toISOString()}
                  className="rounded-md border p-3"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium">
                      {new Intl.DateTimeFormat(locale, {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      }).format(day.date)}
                    </span>
                    {day.balanceMinor !== null && (
                      <span className="text-xs text-muted-foreground">
                        {m.budget_recurring_forecast_balance()}{" "}
                        {formatCurrency(day.balanceMinor, currency)}
                      </span>
                    )}
                  </div>
                  <ul className="mt-2 flex flex-col gap-1">
                    {day.payments.map((payment) => (
                      <li key={payment.id}>
                        <button
                          type="button"
                          className="flex w-full items-baseline justify-between gap-2 text-left text-sm"
                          onClick={() => onOpenPayment(payment)}
                        >
                          <span>{payment.label}</span>
                          <span className="shrink-0">
                            {formatCurrency(
                              payment.reportingAmountMinor,
                              currency,
                            )}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {day.isNegative && (
                    <p className="mt-2 text-xs font-medium text-destructive">
                      {m.budget_recurring_calendar_negative()}
                    </p>
                  )}
                </li>
              ))}
          </ul>

          {selected !== null && (
            <section
              aria-label={new Intl.DateTimeFormat(locale, {
                day: "numeric",
                month: "long",
              }).format(selected.date)}
              className="rounded-md border p-3"
            >
              <h3 className="text-sm font-medium">
                {new Intl.DateTimeFormat(locale, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                }).format(selected.date)}
              </h3>
              <ul className="mt-2 flex flex-col gap-1">
                {selected.payments.map((payment) => (
                  <li key={payment.id}>
                    <button
                      type="button"
                      className="flex w-full items-baseline justify-between gap-2 text-left text-sm"
                      onClick={() => onOpenPayment(payment)}
                    >
                      <span>{payment.label}</span>
                      <span className="shrink-0">
                        {formatCurrency(payment.reportingAmountMinor, currency)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      ) : (
        <p className="rounded-md border p-4 text-center text-sm text-muted-foreground">
          {m.budget_recurring_calendar_empty()}
        </p>
      )}
    </div>
  );
}
