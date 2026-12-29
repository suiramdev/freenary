import { useMutation } from "@tanstack/react-query";
import { Stack } from "expo-router";

import { m } from "@/paraglide/messages.js";
import { client } from "@/shared/api";
import { showToast } from "@/shared/lib/toast";
import { ListRow, ListScreen, ListSection } from "@/shared/ui";

import { shareExport } from "../lib/share-export";

export const DataSettingsPage = () => {
  const exporting = useMutation({
    gcTime: 0,
    mutationFn: async () => shareExport(await client.dataExport.download()),
    onError: () => {
      showToast({ text: m.mobile_data_error(), tone: "error" });
    },
  });

  return (
    <>
      <Stack.Screen options={{ title: m.settings_tab_data() }} />
      <ListScreen>
        <ListSection
          footer={m.mobile_data_note()}
          title={m.settings_export_group_title()}
        >
          <ListRow
            icon="download"
            isBusy={exporting.isPending}
            label={m.settings_export_title()}
            onPress={() => exporting.mutate()}
            tone="tint"
          />
        </ListSection>
      </ListScreen>
    </>
  );
};
