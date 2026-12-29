import type { CheckState } from "@/shared/ui";

export type ServerCheck = "answers" | "sign-in" | "version";

export type ServerProblem =
  | { readonly check: "answers"; readonly kind: "not-freenary" }
  | { readonly check: "answers"; readonly kind: "unreachable" }
  | { readonly check: "sign-in"; readonly kind: "setup-unfinished" }
  | {
      readonly check: "version";
      readonly kind: "app-too-old" | "server-too-old";
      readonly minimum: string;
      readonly version: string;
    };

export const SERVER_CHECKS = [
  "answers",
  "version",
  "sign-in",
] as const satisfies readonly ServerCheck[];

export const checkStateOf = (
  check: ServerCheck,
  running: ServerCheck,
  problem: ServerProblem | null
): CheckState => {
  const reached = SERVER_CHECKS.indexOf(problem?.check ?? running);
  const position = SERVER_CHECKS.indexOf(check);

  if (position !== reached) {
    return position < reached ? "done" : "waiting";
  }

  return problem === null ? "running" : "failed";
};
