import { Temporal } from "temporal-polyfill";

import { m } from "@/paraglide/messages.js";
import { FormDate, FormRow } from "@/shared/ui";

const FURTHEST_YEARS = 80;

export const TargetDateRows = ({
  onChange,
  today,
  value,
}: {
  onChange: (value: Temporal.PlainDate | null) => void;
  today: Temporal.PlainDate;
  value: Temporal.PlainDate | null;
}) =>
  value === null ? (
    <FormRow
      accessory="menu"
      label={m.mobile_goals_target_date()}
      onPress={() => onChange(today.add({ years: 1 }))}
      value={m.mobile_account_optional()}
    />
  ) : (
    <>
      <FormDate
        label={m.mobile_goals_target_date()}
        max={today.add({ years: FURTHEST_YEARS })}
        min={Temporal.PlainDate.compare(value, today) < 0 ? value : today}
        onChange={onChange}
        value={value}
      />
      <FormRow
        label={m.mobile_goals_target_date_remove()}
        onPress={() => onChange(null)}
        tone="tint"
      />
    </>
  );
