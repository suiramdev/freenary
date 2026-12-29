import { dateOf, utcDateOf } from "@freenary/app-model/date-boundary";
import { keepPreviousData, skipToken, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Temporal } from "temporal-polyfill";

import { TRANSACTIONS_QUERY_KEY } from "@/entities/transaction";
import { client } from "@/shared/api";

const SEARCH_SETTLE_MS = 250;
const TRANSACTIONS_SHOWN = 5;
const EARLIEST_DAY = Temporal.PlainDate.from("1970-01-01");

export const useFoundTransactions = (typed: string) => {
  const [search, setSearch] = useState(typed);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(typed), SEARCH_SETTLE_MS);

    return () => clearTimeout(timer);
  }, [typed]);

  return useQuery({
    meta: { errorShownInline: true, keepOffline: false },
    placeholderData: keepPreviousData,
    queryFn:
      search === ""
        ? skipToken
        : () =>
            client.budget.getTransactions({
              from: utcDateOf(EARLIEST_DAY),
              limit: TRANSACTIONS_SHOWN,
              search,
              sort: "date",
              to: dateOf(Temporal.Now.instant()),
            }),
    queryKey: [...TRANSACTIONS_QUERY_KEY, "search", search],
  });
};
