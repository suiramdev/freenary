import { Badge } from "@freenary/ui/components/badge";
import type * as React from "react";

import { m } from "@/paraglide/messages.js";

import { applyFailureMessage } from "../model/apply-failure";
import { useIntegrationSettings } from "../model/use-integration-settings";
import { IntegrationDialog } from "./integration-dialog";
import { IntegrationsRestartNotice } from "./integrations-restart-notice";
import { ServiceRows, ServicesSection } from "./services-section";
import { SettingsSection } from "./settings-section";

type IntegrationSettings = ReturnType<typeof useIntegrationSettings>;

const RestartNotice = ({
  integrations,
}: {
  integrations: IntegrationSettings;
}) => (
  <IntegrationsRestartNotice
    applyError={
      integrations.applyFailure === null
        ? null
        : applyFailureMessage(integrations.applyFailure)
    }
    isApplying={integrations.isApplying}
    onApply={integrations.handleApply}
    onReconnect={integrations.handleReconnect}
    restartPhase={integrations.restartPhase}
    restartRequired={integrations.restartRequired}
  />
);

const ServiceDialog = ({
  integrations,
}: {
  integrations: IntegrationSettings;
}) => (
  <IntegrationDialog
    connectionCount={integrations.connectionCount}
    integration={integrations.opened}
    isBusy={integrations.isBusy}
    isChecking={integrations.isChecking}
    isOpen={integrations.isOpen}
    isSwitchPending={integrations.isSwitchPending}
    onCancelSwitch={integrations.handleCancelSwitch}
    onCheckEnvironment={integrations.handleCheckEnvironment}
    onClose={integrations.handleClose}
    onConfirmSwitch={integrations.handleConfirmSwitch}
    onEdit={integrations.handleEdit}
    onSave={integrations.handleSubmit}
    onTurnOff={integrations.handleTurnOff}
    outcome={integrations.outcome}
    stepKey={integrations.dialogKey}
  />
);

export const ServicesPane = () => {
  const integrations = useIntegrationSettings(true);

  return (
    <>
      <ServicesSection
        isError={integrations.isError}
        isPending={integrations.isPending}
        notice={<RestartNotice integrations={integrations} />}
        onConfigure={integrations.handleConfigure}
        onRetry={integrations.handleRetry}
        rows={integrations.rows}
      />

      <ServiceDialog integrations={integrations} />
    </>
  );
};

interface OperatorServiceSectionProps {
  description?: string;
  integrationId: "assistant" | "banking" | "categorisation" | "email";
  title?: string;
}

const OPERATOR_BADGE = (
  <Badge color="blue">{m.settings_operator_badge()}</Badge>
);

const OperatorServiceRows = ({
  badge,
  integrationId,
  integrations,
}: {
  badge?: React.ReactNode;
  integrationId: OperatorServiceSectionProps["integrationId"];
  integrations: IntegrationSettings;
}) => (
  <>
    <RestartNotice integrations={integrations} />
    <ServiceRows
      badge={badge}
      isError={integrations.isError}
      isPending={integrations.isPending}
      onConfigure={integrations.handleConfigure}
      onRetry={integrations.handleRetry}
      rows={integrations.rows.filter(({ row }) => row.id === integrationId)}
    />
    <ServiceDialog integrations={integrations} />
  </>
);

export const OperatorServiceRow = ({
  integrationId,
}: Pick<OperatorServiceSectionProps, "integrationId">) => {
  const integrations = useIntegrationSettings(true);

  return (
    <OperatorServiceRows
      badge={OPERATOR_BADGE}
      integrationId={integrationId}
      integrations={integrations}
    />
  );
};

export const OperatorServiceSection = ({
  description,
  integrationId,
  title,
}: OperatorServiceSectionProps) => {
  const integrations = useIntegrationSettings(true);

  return (
    <SettingsSection
      action={OPERATOR_BADGE}
      description={description}
      title={title ?? ""}
    >
      <OperatorServiceRows
        integrationId={integrationId}
        integrations={integrations}
      />
    </SettingsSection>
  );
};
