import { Host } from "@expo/ui";
import { Column, LazyColumn } from "@expo/ui/jetpack-compose";
import {
  background,
  clip,
  fillMaxWidth,
  padding,
  Shapes,
} from "@expo/ui/jetpack-compose/modifiers";
import { Children } from "react";
import type { ReactNode } from "react";

import { useColors, useScheme } from "@/shared/theme";

export interface FormContainerProps {
  children: ReactNode;
}

export interface SectionContainerProps {
  children: ReactNode;
  footer?: ReactNode;
  header?: ReactNode;
}

const FILL = { flex: 1 } as const;
const PAGE_PADDING = { bottom: 24, end: 16, start: 16, top: 12 };
const OUTER_RADIUS = 20;
const INNER_RADIUS = 4;

const cornersOf = (index: number, count: number) => {
  const top = index === 0 ? OUTER_RADIUS : INNER_RADIUS;
  const bottom = index === count - 1 ? OUTER_RADIUS : INNER_RADIUS;

  return Shapes.RoundedCorner({
    bottomEnd: bottom,
    bottomStart: bottom,
    topEnd: top,
    topStart: top,
  });
};

export const FormContainer = ({ children }: FormContainerProps) => {
  const colors = useColors();

  return (
    <Host
      colorScheme={useScheme()}
      seedColor={colors.brandPink}
      style={[FILL, { backgroundColor: colors.nativeGround }]}
      useViewportSizeMeasurement
    >
      <LazyColumn
        contentPadding={PAGE_PADDING}
        verticalArrangement={{ spacedBy: 20 }}
      >
        {children}
      </LazyColumn>
    </Host>
  );
};

export const SectionContainer = ({
  children,
  footer,
  header,
}: SectionContainerProps) => {
  const colors = useColors();
  // oxlint-disable-next-line react/no-react-children -- the section shapes each row it is given by its place
  const rows = Children.toArray(children);

  return (
    <Column modifiers={[fillMaxWidth()]} verticalArrangement={{ spacedBy: 8 }}>
      {header ? (
        <Column modifiers={[padding(16, 0, 16, 0)]}>{header}</Column>
      ) : null}
      {rows.length > 0 ? (
        <Column
          modifiers={[fillMaxWidth()]}
          verticalArrangement={{ spacedBy: 2 }}
        >
          {rows.map((row, index) => (
            <Column
              key={`row-${index}`}
              modifiers={[
                fillMaxWidth(),
                clip(cornersOf(index, rows.length)),
                background(colors.nativeGroup),
              ]}
            >
              {row}
            </Column>
          ))}
        </Column>
      ) : null}
      {footer ? (
        <Column modifiers={[padding(16, 0, 16, 0)]}>{footer}</Column>
      ) : null}
    </Column>
  );
};
