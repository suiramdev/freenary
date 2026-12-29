import { resolveEffort } from "@freenary/app-model/assistant-model-choice";
import type { ReasoningEffort } from "@freenary/domain/assistant-subscription";
import { useRouter } from "expo-router";
import { useState } from "react";

import {
  rememberEffort,
  rememberModel,
  useAssistantModel,
  useModelGroups,
} from "@/features/assistant-chat";
import type { ModelGroup } from "@/features/assistant-chat";
import { m } from "@/paraglide/messages.js";
import {
  Form,
  FormPicker,
  FormRow,
  FormSection,
  SheetHeader,
} from "@/shared/ui";

const EFFORT_LABELS = {
  high: m.assistant_effort_high,
  low: m.assistant_effort_low,
  max: m.assistant_effort_max,
  medium: m.assistant_effort_medium,
  minimal: m.assistant_effort_minimal,
  none: m.assistant_effort_none,
  xhigh: m.assistant_effort_xhigh,
} satisfies Record<ReasoningEffort, () => string>;

const ModelSection = ({
  group,
  onSelect,
  selected,
}: {
  group: ModelGroup;
  onSelect: (modelId: string) => void;
  selected: string | null;
}) => (
  <FormSection title={group.title}>
    {group.models.map(({ id, label }) => (
      <FormRow
        accessory={id === selected ? "check" : "none"}
        key={id}
        label={label}
        onPress={() => onSelect(id)}
      />
    ))}
    {group.isLoading ? (
      <FormRow label={m.assistant_model_subscription_loading()} />
    ) : null}
    {group.isFailed ? (
      <>
        <FormRow label={m.assistant_model_subscription_failed()} />
        <FormRow
          label={m.assistant_retry()}
          onPress={() => group.onRetry()}
          tone="tint"
        />
      </>
    ) : null}
  </FormSection>
);

export const ChatModelPage = () => {
  const router = useRouter();
  const current = useAssistantModel();
  const groups = useModelGroups();
  const [chosenModel, setChosenModel] = useState<string | null>(null);
  const [chosenEffort, setChosenEffort] = useState<ReasoningEffort | null>(
    null
  );

  const selected = chosenModel ?? current.selected;
  const option = groups
    .flatMap(({ models }) => models)
    .find(({ id }) => id === selected);

  const effort = resolveEffort(chosenEffort ?? current.effort, option);
  const efforts = option?.efforts ?? [];

  const handleConfirm = () => {
    if (selected !== null) {
      rememberModel(selected);
    }

    if (chosenEffort !== null) {
      rememberEffort(chosenEffort);
    }

    router.back();
  };

  return (
    <>
      <SheetHeader
        submit={{
          isDisabled: selected === null,
          label: m.mobile_ask_use_model(),
          onPress: handleConfirm,
        }}
        title={m.assistant_model_label()}
      />
      <Form>
        {groups.map((group) => (
          <ModelSection
            group={group}
            key={group.id}
            onSelect={setChosenModel}
            selected={selected}
          />
        ))}
        <FormSection>
          {effort !== null && efforts.length > 0 ? (
            <FormPicker
              label={m.assistant_effort_label()}
              onChange={setChosenEffort}
              options={efforts.map((level) => ({
                label: EFFORT_LABELS[level](),
                value: level,
              }))}
              value={effort}
            />
          ) : null}
          <FormRow
            accessory="chevron"
            label={m.mobile_ask_manage_subscriptions()}
            onPress={() => {
              router.back();
              router.push("/settings/assistant");
            }}
          />
        </FormSection>
      </Form>
    </>
  );
};
