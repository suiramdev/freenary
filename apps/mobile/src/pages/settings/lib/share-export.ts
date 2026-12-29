import type { DataExport } from "@freenary/api/lib/data-export";
import { Effect } from "effect";
import { File, Paths } from "expo-file-system";
import { shareAsync } from "expo-sharing";

const DAY_LENGTH = 10;
const INDENT = 2;

export const shareExport = (exported: DataExport): Promise<void> =>
  Effect.runPromise(
    Effect.acquireUseRelease(
      Effect.sync(() => {
        const day = exported.exportedAt.slice(0, DAY_LENGTH);
        const file = new File(Paths.cache, `freenary-export-${day}.json`);

        file.create({ overwrite: true });

        return file;
      }),
      (file) =>
        Effect.tryPromise(async () => {
          file.write(JSON.stringify(exported, null, INDENT));
          await shareAsync(file.uri, {
            UTI: "public.json",
            mimeType: "application/json",
          });
        }),
      (file) => Effect.sync(() => file.delete())
    )
  );
