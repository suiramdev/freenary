import { countriesFor } from "@freenary/app-model/countries";
import type { Country } from "@freenary/app-model/countries";
import { openBrowserAsync } from "expo-web-browser";
import { useState } from "react";
import { Pressable, SectionList, StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { Button, GroupedRow, LinkAction, Text, ValueRow } from "@/shared/ui";

import { countrySectionsOf, isLimited } from "../lib/country-sections";
import type { CountrySection } from "../lib/country-sections";
import { SearchField } from "./search-field";
import { StepFrame, StepHeading } from "./step-screen";

const CONTRIBUTE_URL = "https://github.com/suiramdev/freenary";

const styles = StyleSheet.create({
  content: { paddingBottom: 24, paddingHorizontal: 16, paddingTop: 16 },
  empty: { paddingHorizontal: 16, paddingTop: 20 },
  gap: { height: 20 },
  header: { gap: 22, paddingBottom: 18 },
  note: {
    alignItems: "flex-start",
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  title: { paddingBottom: 7, paddingHorizontal: 16 },
});

const SECTION_TITLES = {
  all: m.mobile_onboarding_all_countries,
  selected: m.mobile_onboarding_selected,
} satisfies Record<CountrySection["key"], () => string>;

const SectionGap = ({
  leadingItem,
  trailingSection,
}: {
  leadingItem?: Country;
  trailingSection?: CountrySection;
}) => (leadingItem && trailingSection ? <View style={styles.gap} /> : null);

const ContributeNote = () => (
  <View style={styles.note}>
    <Text size="footnote" tone="muted">
      {m.onboarding_contribute_prompt()}
    </Text>
    <LinkAction
      label={m.onboarding_contribute_link()}
      onPress={() => {
        void openBrowserAsync(CONTRIBUTE_URL);
      }}
    />
  </View>
);

export const CountryStep = ({
  onChange,
  onContinue,
  selected,
}: {
  onChange: (countries: readonly string[]) => void;
  onContinue: () => void;
  selected: readonly string[];
}) => {
  const [query, setQuery] = useState("");
  const sections = countrySectionsOf(
    countriesFor(getLocale()),
    selected,
    query
  );

  const isNothingFound = sections.every(({ key }) => key === "selected");

  const toggle = (code: string) => {
    onChange(
      selected.includes(code)
        ? selected.filter((kept) => kept !== code)
        : [...selected, code]
    );
  };

  return (
    <StepFrame
      footer={
        <Button
          disabled={selected.length === 0}
          label={m.onboarding_continue()}
          onPress={onContinue}
        />
      }
    >
      <SectionList
        ListFooterComponent={
          <>
            {isNothingFound ? (
              <View style={styles.empty}>
                <Text tone="muted">{m.onboarding_country_empty()}</Text>
              </View>
            ) : null}
            <ContributeNote />
          </>
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <StepHeading
              text={m.onboarding_country_description()}
              title={m.onboarding_country_title()}
            />
            <SearchField
              label={m.onboarding_country_search_placeholder()}
              onChange={setQuery}
              value={query}
            />
          </View>
        }
        SectionSeparatorComponent={SectionGap}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyExtractor={({ code }) => code}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        renderItem={({ index, item: country, section }) => (
          <GroupedRow
            isFirst={index === 0}
            isLast={index === section.data.length - 1}
          >
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: section.key === "selected" }}
              onPress={() => toggle(country.code)}
            >
              <ValueRow
                accessory={section.key === "selected" ? "check" : undefined}
                accessoryTone="tint"
                label={country.name}
                value={
                  isLimited(country)
                    ? m.onboarding_country_partial_badge()
                    : undefined
                }
              />
            </Pressable>
          </GroupedRow>
        )}
        renderSectionHeader={({ section }) => (
          <Text
            accessibilityRole="header"
            size="footnote"
            style={styles.title}
            tone="muted"
            weight="medium"
          >
            {SECTION_TITLES[section.key]()}
          </Text>
        )}
        sections={sections}
        stickySectionHeadersEnabled={false}
      />
    </StepFrame>
  );
};
