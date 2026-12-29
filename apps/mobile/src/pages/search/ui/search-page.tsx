import { useRouter } from "expo-router";
import { useState } from "react";
import { SectionList, StyleSheet, View } from "react-native";

import { showTransactions } from "@/features/transaction-filter";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { GroupedRow, RowGroup } from "@/shared/ui";

import { useSearchSections } from "../model/use-search-sections";
import { FoundTransactions } from "./found-transactions";
import { SearchHeader } from "./search-header";
import { SearchRow } from "./search-row";
import { SectionTitle } from "./section-title";

const TEXT_INSET = 49;

const styles = StyleSheet.create({
  content: { paddingBottom: 32, paddingHorizontal: 16 },
  page: { flex: 1 },
});

export const SearchPage = () => {
  const router = useRouter();
  const colors = useColors();
  const [text, setText] = useState("");
  const typed = text.trim();
  const sections = useSearchSections(typed);

  const handleClose = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const leaveFor = (open: () => void) => {
    handleClose();
    open();
  };

  const handleAsk = () => {
    if (typed !== "") {
      leaveFor(() =>
        router.push({
          params: { id: "new", prompt: typed },
          pathname: "/conversation/[id]",
        })
      );
    }
  };

  return (
    <View style={[styles.page, { backgroundColor: colors.nativeGround }]}>
      <SearchHeader
        onAsk={handleAsk}
        onClose={handleClose}
        onType={setText}
        text={text}
      />
      <SectionList
        ListHeaderComponent={
          typed === "" ? undefined : (
            <>
              <SectionTitle>{m.command_menu_group_ask()}</SectionTitle>
              <RowGroup>
                <SearchRow
                  entry={{
                    detail: m.command_menu_ask_description(),
                    icon: "sparkles",
                    id: "ask",
                    label: m.command_menu_ask({ question: typed }),
                    onOpen: handleAsk,
                  }}
                />
              </RowGroup>
              <FoundTransactions
                hasOtherResults={sections.length > 0}
                onOpen={(id) =>
                  leaveFor(() =>
                    router.push({
                      params: { id },
                      pathname: "/transaction/[id]",
                    })
                  )
                }
                onSeeAll={() =>
                  leaveFor(() => showTransactions({ search: typed }))
                }
                typed={typed}
              />
            </>
          )
        }
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets
        keyExtractor={({ id }) => id}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        renderItem={({ index, item: entry, section }) => (
          <GroupedRow
            isFirst={index === 0}
            isLast={index === section.data.length - 1}
            separatorInset={TEXT_INSET}
          >
            <SearchRow
              entry={{ ...entry, onOpen: () => leaveFor(entry.onOpen) }}
            />
          </GroupedRow>
        )}
        renderSectionHeader={({ section }) => (
          <SectionTitle>{section.title}</SectionTitle>
        )}
        sections={sections}
        stickySectionHeadersEnabled={false}
      />
    </View>
  );
};
