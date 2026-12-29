import { FieldGroup, Host } from "@expo/ui";
import {
  listRowBackground,
  scrollContentBackground,
  tint,
} from "@expo/ui/swift-ui/modifiers";

import { useColors, useScheme } from "@/shared/theme";

import type { FormContainerProps, SectionContainerProps } from "./form-layout";

const FILL = { flex: 1 } as const;

export const FormContainer = ({ children }: FormContainerProps) => {
  const colors = useColors();

  return (
    <Host
      colorScheme={useScheme()}
      style={[FILL, { backgroundColor: colors.nativeGround }]}
      useViewportSizeMeasurement
    >
      <FieldGroup
        modifiers={[scrollContentBackground("hidden"), tint(colors.nativeTint)]}
      >
        {children}
      </FieldGroup>
    </Host>
  );
};

export const SectionContainer = ({
  children,
  footer,
  header,
}: SectionContainerProps) => {
  const colors = useColors();

  return (
    <FieldGroup.Section modifiers={[listRowBackground(colors.nativeGroup)]}>
      {header ? (
        <FieldGroup.SectionHeader>{header}</FieldGroup.SectionHeader>
      ) : null}
      {children}
      {footer ? (
        <FieldGroup.SectionFooter>{footer}</FieldGroup.SectionFooter>
      ) : null}
    </FieldGroup.Section>
  );
};
