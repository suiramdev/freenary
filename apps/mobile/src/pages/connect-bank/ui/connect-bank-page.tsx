import { useQuery } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useState } from "react";
import { SectionList, StyleSheet, View } from "react-native";

import {
  bankSectionsOf,
  confirmEditAccess,
  useBankAccess,
  useBankLinking,
  useConnections,
} from "@/features/bank-connection";
import type { BankOption } from "@/features/bank-connection";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { authClient, orpc } from "@/shared/api";
import { useColors } from "@/shared/theme";
import {
  GroupedRow,
  ListMessage,
  OfflineBanner,
  SheetHeader,
  Skeleton,
  Text,
} from "@/shared/ui";

import { BankOptionRow } from "./bank-option-row";

const NO_BANKS = [] as const;
const NO_COUNTRIES = [] as const;
const SEPARATOR_INSET = 49;
const SKELETON_HEIGHT = 260;

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingBottom: 40, paddingHorizontal: 16 },
  footer: { paddingHorizontal: 16, paddingTop: 10 },
  header: { paddingBottom: 7, paddingHorizontal: 16 },
  laterSection: { paddingTop: 20 },
  loading: { paddingTop: 8 },
});

const optionId = (option: BankOption): string =>
  option.kind === "connected"
    ? option.connection.id
    : `${option.bank.country}:${option.bank.id}`;

const BanksLoading = () => (
  <View
    accessibilityLabel={m.bank_list_loading()}
    accessible
    style={styles.loading}
  >
    <Skeleton height={SKELETON_HEIGHT} radius={22} />
  </View>
);

const readTaxCountries = async (): Promise<readonly string[]> => {
  const { data: session } = await authClient().getSession();

  return session?.user.taxCountries ?? NO_COUNTRIES;
};

const useCountryName = () => {
  const names = new Intl.DisplayNames(getLocale(), { type: "region" });

  return (code: string): string => names.of(code) ?? code;
};

export const ConnectBankPage = () => {
  const colors = useColors();
  const linking = useBankLinking();
  const countryName = useCountryName();
  const { data: taxCountries = NO_COUNTRIES } = useQuery({
    queryFn: readTaxCountries,
    queryKey: ["session", "tax-countries"],
  });

  const [search, setSearch] = useState("");
  const { connections, isMissing, isPending, refetch } = useConnections();
  const { connect, openingId, reconnect } = useBankAccess({
    isReplacing: true,
  });

  const institutions = useQuery({
    ...orpc.bankConnection.listInstitutions.queryOptions({
      enabled: linking === "available",
    }),
    meta: { errorShownInline: true, keepOffline: false },
  });

  const banks = institutions.data?.banks ?? NO_BANKS;
  const isUnavailable = linking === "unavailable";
  const isFailed =
    linking === "check-failed" ||
    isMissing ||
    (institutions.isError && banks.length === 0);

  const isLoading =
    !(isFailed || isUnavailable) && (isPending || !institutions.data);

  const sections =
    isLoading || isFailed || isUnavailable
      ? []
      : bankSectionsOf({
          banks,
          connections,
          countryName,
          search,
          taxCountries,
        });

  const choose = (option: BankOption) => {
    if (option.kind === "available") {
      void connect(option.bank);

      return;
    }

    const { connection } = option;

    if (connection.status === "ACTIVE") {
      confirmEditAccess(connection.institutionName, () => {
        void reconnect(connection);
      });

      return;
    }

    void reconnect(connection);
  };

  const empty = () => {
    if (isLoading) {
      return <BanksLoading />;
    }

    if (isUnavailable) {
      return (
        <ListMessage
          icon="landmark"
          text={m.bank_linking_unavailable_description()}
          title={m.bank_linking_unavailable_title()}
        />
      );
    }

    return isFailed ? (
      <ListMessage
        action={{
          label: m.query_error_retry(),
          loading: institutions.isFetching,
          onPress: () => {
            void refetch();
            void institutions.refetch();
          },
        }}
        icon="circle-alert"
        title={m.bank_list_error_title()}
      />
    ) : (
      <ListMessage
        icon="search"
        title={
          search === ""
            ? m.bank_list_empty_title()
            : m.bank_list_empty_search_title()
        }
      />
    );
  };

  return (
    <>
      <SheetHeader title={m.settings_bank_accounts_connect()} />
      <Stack.Screen
        options={{
          headerSearchBarOptions: {
            autoCapitalize: "none",
            hideNavigationBar: false,
            hideWhenScrolling: false,
            onCancelButtonPress: () => setSearch(""),
            onChangeText: ({ nativeEvent }) => setSearch(nativeEvent.text),
            onClose: () => setSearch(""),
            placeholder: m.bank_search_placeholder(),
            placement: "stacked",
          },
        }}
      />
      <SectionList
        ListEmptyComponent={empty()}
        ListFooterComponent={
          sections.length > 0 ? (
            <Text size="footnote" style={styles.footer} tone="muted">
              {m.mobile_bank_pick_footer()}
            </Text>
          ) : undefined
        }
        ListHeaderComponent={
          <OfflineBanner loadedAt={institutions.dataUpdatedAt} />
        }
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyExtractor={optionId}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        renderItem={({ index, item: option, section }) => (
          <GroupedRow
            isFirst={index === 0}
            isLast={index === section.data.length - 1}
            separatorInset={SEPARATOR_INSET}
          >
            <BankOptionRow
              isDisabled={openingId !== null}
              isOpening={
                openingId !== null &&
                openingId ===
                  (option.kind === "connected"
                    ? option.connection.id
                    : option.bank.id)
              }
              onPress={() => choose(option)}
              option={option}
            />
          </GroupedRow>
        )}
        renderSectionHeader={({ section }) => (
          <Text
            accessibilityRole="header"
            size="footnote"
            style={[
              styles.header,
              section.country !== sections[0]?.country && styles.laterSection,
            ]}
            tone="muted"
          >
            {section.country === null
              ? m.bank_section_connected()
              : countryName(section.country)}
          </Text>
        )}
        sections={sections}
        stickySectionHeadersEnabled={false}
        style={{ backgroundColor: colors.nativeGround }}
      />
    </>
  );
};
