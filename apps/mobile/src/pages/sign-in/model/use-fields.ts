import { useState } from "react";
import type { z } from "zod";

type Values = Record<string, string>;

export const useFields = <T extends Values>(initial: T) => {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});

  return {
    bind: (name: keyof T & string) => ({
      error: errors[name],
      onChangeText: (typed: string) => {
        setValues((previous) => ({ ...previous, [name]: typed }));
        setErrors((previous) => ({ ...previous, [name]: undefined }));
      },
      testID: name,
      value: values[name],
    }),
    submitWith: (
      schema: z.ZodType<T, T>,
      onValid: (parsed: T) => Promise<void>
    ) => {
      const parsed = schema.safeParse(values);

      if (parsed.success) {
        setErrors({});
        void onValid(parsed.data);

        return;
      }

      const messages: Partial<Record<keyof T, string>> = {};

      for (const issue of parsed.error.issues) {
        // SAFETY: the schema has exactly the fields of T, and every issue names one of them.
        const name = issue.path[0] as keyof T;

        messages[name] ??= issue.message;
      }

      setErrors(messages);
    },
  };
};
