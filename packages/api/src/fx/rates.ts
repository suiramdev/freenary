import prisma from "@freenary/db";
import { Data, Effect, Schedule } from "effect";

import { fetchCurrencies, fetchRates } from "./frankfurter";
import type { FetchResponse } from "./frankfurter";
import { REFERENCE_CURRENCY, rateBookOf } from "./rate-book";
import type { RateBook, RateRow } from "./rate-book";

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const DEFAULT_HISTORY_DAYS = 2 * 365;
const LOOKBACK_DAYS = 14;
const DAYS_PER_REQUEST = 366;
const REFRESH_INTERVAL = "6 hours";
const CURRENCY_LIST_TIMEOUT = "5 seconds";
const INSERT_BATCH_SIZE = 5000;
const FIRST_EUR_DAY = "1999-01-01";

class ExchangeRatesNotStored extends Data.TaggedError(
  "ExchangeRatesNotStored"
)<{
  readonly detail: string;
}> {
  override get message() {
    return `The exchange rates could not be stored: ${this.detail}`;
  }
}

const notStored = (cause: unknown) =>
  new ExchangeRatesNotStored({ detail: String(cause) });

const isoDay = (date: Date): string => date.toISOString().slice(0, 10);

const dayBefore = (date: Date): Date => new Date(date.getTime() - MS_PER_DAY);

const laterDay = (first: string, second: string): string =>
  first > second ? first : second;

interface DayRange {
  endDay?: string;
  startDay: string;
}

interface RequestRange {
  endDay: string;
  startDay: string;
}

export interface RateRequest extends RequestRange {
  currencies: string[];
}

export interface StoredRange {
  earliest: Date;
  latest: Date;
}

export const missingRateRanges = (
  stored: StoredRange | undefined,
  earliestNeeded: Date,
  today: Date
): DayRange[] => {
  const wantedStart = laterDay(isoDay(earliestNeeded), FIRST_EUR_DAY);

  if (stored === undefined) {
    return [{ startDay: wantedStart }];
  }

  const ranges: DayRange[] = [];

  if (wantedStart < isoDay(stored.earliest)) {
    ranges.push({
      endDay: isoDay(dayBefore(stored.earliest)),
      startDay: wantedStart,
    });
  }

  if (isoDay(stored.latest) < isoDay(today)) {
    ranges.push({
      startDay: isoDay(new Date(stored.latest.getTime() + MS_PER_DAY)),
    });
  }

  return ranges;
};

export const requestRanges = (range: DayRange, today: Date): RequestRange[] => {
  const end = new Date(`${range.endDay ?? isoDay(today)}T00:00:00.000Z`);
  const requests: RequestRange[] = [];

  for (
    let start = new Date(`${range.startDay}T00:00:00.000Z`);
    start <= end;
    start = new Date(start.getTime() + DAYS_PER_REQUEST * MS_PER_DAY)
  ) {
    const last = new Date(
      start.getTime() + (DAYS_PER_REQUEST - 1) * MS_PER_DAY
    );

    requests.push({
      endDay: isoDay(last < end ? last : end),
      startDay: isoDay(start),
    });
  }

  return requests;
};

export const plannedRateRequests = (
  currencies: readonly string[],
  stored: ReadonlyMap<string, StoredRange>,
  earliestNeeded: Date,
  today: Date
): RateRequest[] => {
  const groups = new Map<string, { currencies: string[]; range: DayRange }>();

  for (const currency of currencies) {
    for (const range of missingRateRanges(
      stored.get(currency),
      earliestNeeded,
      today
    )) {
      const key = `${range.startDay}/${range.endDay ?? ""}`;
      const group = groups.get(key);

      if (group) {
        group.currencies.push(currency);
      } else {
        groups.set(key, { currencies: [currency], range });
      }
    }
  }

  return [...groups.values()].flatMap(({ currencies: quoted, range }) => {
    const requests = requestRanges(range, today);

    return (range.endDay === undefined ? requests : requests.toReversed()).map(
      (request) => ({ ...request, currencies: quoted })
    );
  });
};

export const currenciesInUse = async (): Promise<string[]> => {
  const [accounts, balances, transactions, originals, holdings, members] =
    await Promise.all([
      prisma.bankAccount.findMany({
        distinct: ["currency"],
        select: { currency: true },
      }),
      prisma.accountBalance.findMany({
        distinct: ["currency"],
        select: { currency: true },
      }),
      prisma.transaction.findMany({
        distinct: ["currency"],
        select: { currency: true },
      }),
      prisma.transaction.findMany({
        distinct: ["originalCurrency"],
        select: { originalCurrency: true },
      }),
      prisma.holding.findMany({
        distinct: ["currency"],
        select: { currency: true },
      }),
      prisma.user.findMany({
        distinct: ["reportingCurrency"],
        select: { reportingCurrency: true },
      }),
    ]);

  const codes = [
    ...accounts.map((row) => row.currency),
    ...balances.map((row) => row.currency),
    ...transactions.map((row) => row.currency),
    ...originals.map((row) => row.originalCurrency),
    ...holdings.map((row) => row.currency),
    ...members.map((row) => row.reportingCurrency),
  ];

  return [
    ...new Set(
      codes.filter(
        (code): code is string => code !== null && code !== REFERENCE_CURRENCY
      )
    ),
  ].toSorted();
};

const storedRanges = async (
  currencies: readonly string[]
): Promise<Map<string, StoredRange>> => {
  const groups = await prisma.exchangeRate.groupBy({
    _max: { date: true },
    _min: { date: true },
    by: ["currency"],
    where: { currency: { in: [...currencies] } },
  });

  return new Map(
    groups.flatMap((group) =>
      group._min.date && group._max.date
        ? [
            [
              group.currency,
              { earliest: group._min.date, latest: group._max.date },
            ] as const,
          ]
        : []
    )
  );
};

const earliestNeededDay = async (today: Date): Promise<Date> => {
  const transactions = await prisma.transaction.aggregate({
    _min: { date: true },
  });

  const defaultStart = new Date(
    today.getTime() - DEFAULT_HISTORY_DAYS * MS_PER_DAY
  );

  const earliest = transactions._min.date;
  const start = earliest && earliest < defaultStart ? earliest : defaultStart;

  return new Date(start.getTime() - LOOKBACK_DAYS * MS_PER_DAY);
};

const storeRates = async (rates: readonly RateRow[]): Promise<number> => {
  let stored = 0;

  for (let start = 0; start < rates.length; start += INSERT_BATCH_SIZE) {
    // eslint-disable-next-line no-await-in-loop -- one batch at a time keeps each insert small
    const { count } = await prisma.exchangeRate.createMany({
      data: rates.slice(start, start + INSERT_BATCH_SIZE).map((rate) => ({
        currency: rate.currency,
        date: rate.date,
        ratePerEur: rate.ratePerEur,
      })),
      skipDuplicates: true,
    });

    stored += count;
  }

  return stored;
};

export const refreshExchangeRates = Effect.fn("fx.refreshExchangeRates")(
  function* refreshExchangeRates(
    fetchResponse: FetchResponse,
    today: Date = new Date()
  ) {
    const inUse = yield* Effect.tryPromise({
      catch: notStored,
      try: currenciesInUse,
    });

    if (inUse.length === 0) {
      return 0;
    }

    const [stored, earliestNeeded] = yield* Effect.tryPromise({
      catch: notStored,
      try: () => Promise.all([storedRanges(inUse), earliestNeededDay(today)]),
    });

    const planned = plannedRateRequests(inUse, stored, earliestNeeded, today);

    if (planned.length === 0) {
      return 0;
    }

    const listed = new Set(yield* fetchCurrencies(fetchResponse));
    const requests = planned.flatMap((request) => {
      const currencies = request.currencies.filter((code) => listed.has(code));

      return currencies.length === 0 ? [] : [{ ...request, currencies }];
    });

    let added = 0;

    for (const range of requests) {
      const fetched = yield* fetchRates(
        fetchResponse,
        range.currencies,
        range.startDay,
        range.endDay
      );

      added += yield* Effect.tryPromise({
        catch: notStored,
        try: () =>
          storeRates(
            fetched.map((rate) => ({
              currency: rate.currency,
              date: new Date(`${rate.date}T00:00:00.000Z`),
              ratePerEur: rate.ratePerEur,
            }))
          ),
      });
    }

    return added;
  }
);

const warnRefreshFailed = (failure: { readonly message: string }) =>
  Effect.sync(() => {
    console.warn(
      `[exchange-rates] ${failure.message}. The stored rates stay in use and the refresh runs again in ${REFRESH_INTERVAL}.`
    );
  });

const refreshQuietly = (fetchResponse: FetchResponse) =>
  refreshExchangeRates(fetchResponse).pipe(
    Effect.asVoid,
    Effect.catchTags({
      ExchangeRatesNotStored: warnRefreshFailed,
      ExchangeRatesUnavailable: warnRefreshFailed,
    })
  );

export const refreshExchangeRatesNow = (): Promise<void> =>
  Effect.runPromise(refreshQuietly(fetch));

export const exchangeRateRefresh = {
  start: () => {
    Effect.runFork(
      refreshQuietly(fetch).pipe(
        Effect.repeat(Schedule.spaced(REFRESH_INTERVAL))
      )
    );
  },
};

const ratesBetween = async (
  currencies: readonly string[],
  from: Date,
  to: Date
): Promise<RateRow[]> => {
  const foreign = [
    ...new Set(currencies.filter((code) => code !== REFERENCE_CURRENCY)),
  ];

  if (foreign.length === 0) {
    return [];
  }

  const lookbackStart = new Date(from.getTime() - LOOKBACK_DAYS * MS_PER_DAY);

  const [window, lastBefore] = await Promise.all([
    prisma.exchangeRate.findMany({
      select: { currency: true, date: true, ratePerEur: true },
      where: {
        currency: { in: foreign },
        date: { gte: lookbackStart, lte: to },
      },
    }),
    prisma.exchangeRate.findMany({
      distinct: ["currency"],
      orderBy: [{ currency: "asc" }, { date: "desc" }],
      select: { currency: true, date: true, ratePerEur: true },
      where: { currency: { in: foreign }, date: { lt: lookbackStart } },
    }),
  ]);

  return [...lastBefore, ...window];
};

export const loadRateBook = async (
  currencies: readonly string[],
  from: Date,
  to: Date
): Promise<RateBook> => rateBookOf(await ratesBetween(currencies, from, to));

const storedRateCurrencies = async (): Promise<string[]> => {
  const rows = await prisma.exchangeRate.findMany({
    distinct: ["currency"],
    select: { currency: true },
  });

  return rows.map((row) => row.currency);
};

export const reportingCurrencyChoices = Effect.fn(
  "fx.reportingCurrencyChoices"
)(function* reportingCurrencyChoices(fetchResponse: FetchResponse) {
  const stored = Effect.promise(storedRateCurrencies);
  const currencies = yield* fetchCurrencies(fetchResponse).pipe(
    Effect.timeoutOrElse({
      duration: CURRENCY_LIST_TIMEOUT,
      orElse: () => stored,
    }),
    Effect.catchTag("ExchangeRatesUnavailable", () => stored)
  );

  return [REFERENCE_CURRENCY, ...currencies].toSorted();
});

export const rateCurrencyOptions = (): Promise<string[]> =>
  Effect.runPromise(reportingCurrencyChoices(fetch));

export const latestRateDate = async (): Promise<Date | null> => {
  const latest = await prisma.exchangeRate.aggregate({ _max: { date: true } });

  return latest._max.date;
};
