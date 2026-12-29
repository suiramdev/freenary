import { MANUAL_CSV_PROBLEMS } from "@freenary/domain/manual-transaction";
import type { ManualCsvProblem } from "@freenary/domain/manual-transaction";
import { ORPCError } from "@orpc/client";
import { z } from "zod";

import { m } from "@/paraglide/messages.js";

const LISTED_LINES = 5;

const PROBLEM_MESSAGES = {
  "bad-amount": m.manual_csv_problem_amount,
  "bad-date": m.manual_csv_problem_date,
  "bad-quote": m.manual_csv_problem_quote,
  "cell-count": m.manual_csv_problem_cells,
  "missing-columns": m.manual_csv_problem_missing_columns,
  "no-description": m.manual_csv_problem_description,
  "no-rows": m.manual_csv_problem_no_rows,
  "text-too-long": m.manual_csv_problem_text,
  "too-many-columns": m.manual_csv_problem_columns,
  "too-many-rows": m.manual_csv_problem_rows,
  "total-too-large": m.manual_csv_problem_total,
  "unknown-category": m.manual_csv_problem_category,
} satisfies Record<ManualCsvProblem, (inputs: { value: string }) => string>;

const REFUSALS = new Map([
  ["BAD_REQUEST", m.manual_csv_error],
  ["NOT_FOUND", m.manual_csv_account_gone],
  ["PRECONDITION_FAILED", m.manual_transaction_owes_nothing],
  ["TOO_MANY_REQUESTS", m.manual_csv_rate_limited],
  ["UNPROCESSABLE_CONTENT", m.manual_csv_balance_too_large],
]);

const lineErrors = z.object({
  errors: z.array(
    z.object({
      line: z.number(),
      problem: z.enum(MANUAL_CSV_PROBLEMS),
      value: z.string(),
    })
  ),
});

export interface CsvRefusal {
  readonly lines: string | null;
  readonly title: string;
}

const linesOf = (error: ORPCError<string, unknown>): string | null => {
  const parsed = lineErrors.safeParse(error.data);

  if (!parsed.success || parsed.data.errors.length === 0) {
    return null;
  }

  const { errors } = parsed.data;
  const listed = errors.slice(0, LISTED_LINES).map(({ line, problem, value }) =>
    m.manual_csv_line_error({
      line,
      message: PROBLEM_MESSAGES[problem]({ value }),
    })
  );

  const hidden = errors.length - listed.length;

  if (hidden > 0) {
    listed.push(m.mobile_account_csv_more({ count: hidden }));
  }

  return listed.join("\n\n");
};

export const csvRefusalOf = (error: Error): CsvRefusal => {
  if (!(error instanceof ORPCError)) {
    return { lines: null, title: m.manual_csv_failed() };
  }

  return {
    lines: linesOf(error),
    title: (REFUSALS.get(error.code) ?? m.manual_csv_failed)(),
  };
};
