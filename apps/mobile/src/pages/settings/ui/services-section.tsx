import { useQuery } from "@tanstack/react-query";

import { m } from "@/paraglide/messages.js";
import { orpc } from "@/shared/api";
import { ListRow, ListSection } from "@/shared/ui";
import type { IconName } from "@/shared/ui";

import { openWebSettings } from "../lib/open-web";
import { LoadError } from "./load-error";
import { LoadingRows } from "./loading-rows";

const SERVICES = [
  {
    icon: "landmark",
    id: "banking",
    label: m.settings_operator_banking_title,
  },
  {
    icon: "tag",
    id: "categorisation",
    label: m.settings_operator_categorisation_title,
  },
  { icon: "mail", id: "email", label: m.mobile_server_email },
  { icon: "bot", id: "assistant", label: m.mobile_assistant_model },
] as const satisfies readonly {
  icon: IconName;
  id: string;
  label: () => string;
}[];

const VARIANTS: Readonly<Record<string, () => string>> = {
  "enable-banking": m.setup_variant_enable_banking,
  jev: m.setup_variant_jev,
  laya: m.setup_variant_laya,
  llm: m.setup_variant_openai_compatible,
  mock: m.setup_variant_mock,
  "openai-compatible": m.setup_variant_openai_compatible,
  powens: m.setup_variant_powens,
  resend: m.setup_variant_resend,
  smtp: m.setup_variant_smtp,
  "subq-snap": m.setup_variant_subq_snap,
  "system-one": m.setup_variant_system_one,
  von: m.setup_variant_von,
  "zero-shot": m.setup_variant_zero_shot,
};

const stateText = ({
  configuredBy,
  selectedVariantId,
  state,
}: {
  configuredBy: string | null;
  selectedVariantId: string;
  state: string;
}): string => {
  if (configuredBy === "environment" || state === "configured") {
    return VARIANTS[selectedVariantId]?.() ?? selectedVariantId;
  }

  return state === "disabled"
    ? m.mobile_server_service_off()
    : m.settings_integrations_state_incomplete();
};

export const ServicesSection = () => {
  const query = useQuery({
    ...orpc.instance.describe.queryOptions(),
    meta: { errorShownInline: true, keepOffline: false },
  });

  if (query.data === undefined) {
    return query.isError ? (
      <LoadError query={query} title={m.settings_integrations_load_error()} />
    ) : (
      <LoadingRows label={m.settings_services_group_title()} />
    );
  }

  return (
    <ListSection
      footer={m.mobile_server_services_note()}
      hasIcons
      title={m.settings_services_group_title()}
    >
      {SERVICES.flatMap(({ icon, id, label }) => {
        const service = query.data.integrations.find(
          (integration) => integration.id === id
        );

        return service === undefined
          ? []
          : [
              <ListRow
                accessory="arrow-up-right"
                detail={stateText(service)}
                icon={icon}
                key={id}
                label={label()}
                onPress={() => openWebSettings("services")}
                value={
                  service.state === "disabled"
                    ? m.settings_services_set_up()
                    : undefined
                }
              />,
            ];
      })}
    </ListSection>
  );
};
