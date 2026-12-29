import type { ReactNode } from "react";
import {
  Linking,
  Text as NativeText,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { RADIUS, useColors } from "@/shared/theme";

import { parseMarkdown } from "./markdown-tree";
import type { Block, Inline } from "./markdown-tree";
import { Separator } from "./surface";
import { FONT_FAMILY, Text } from "./text";

const MONOSPACE = Platform.select({ default: "monospace", ios: "Menlo" });

const styles = StyleSheet.create({
  blocks: { gap: 10 },
  code: { borderRadius: 12 },
  codeContent: { padding: 12 },
  codeText: { fontFamily: MONOSPACE, fontSize: 13, lineHeight: 19 },
  heading: { marginTop: 4 },
  inlineCode: { fontFamily: MONOSPACE, fontSize: 14 },
  link: { textDecorationLine: "underline" },
  list: { gap: 6 },
  listBody: { flex: 1, gap: 6 },
  listRow: { flexDirection: "row", gap: 8 },
  marker: { minWidth: 14, textAlign: "right" },
  prose: { fontSize: 17, lineHeight: 25 },
  quote: { borderLeftWidth: 3, paddingLeft: 12 },
  small: { fontSize: 14, lineHeight: 20 },
  table: { borderRadius: RADIUS.group, overflow: "hidden" },
  tableCell: { flexDirection: "row", gap: 12, justifyContent: "space-between" },
  tableLabel: { flexShrink: 1 },
  tableRow: { gap: 4, paddingHorizontal: 16, paddingVertical: 11 },
  tableValue: { flexShrink: 1, textAlign: "right" },
});

const inlineStyles = StyleSheet.create({
  italic: { fontStyle: "italic" },
  strong: { fontFamily: FONT_FAMILY.semibold },
  struck: { textDecorationLine: "line-through" },
});

type MarkdownSize = "prose" | "small";

interface Appearance {
  isMuted: boolean;
  size: MarkdownSize;
}

const InlineView = ({ node }: { node: Inline }): ReactNode => {
  const colors = useColors();

  if (node.kind === "text") {
    return node.text;
  }

  if (node.kind === "code") {
    return <NativeText style={styles.inlineCode}>{node.text}</NativeText>;
  }

  const children = node.children.map((child, index) => (
    <InlineView key={index} node={child} />
  ));

  return node.kind === "link" ? (
    <NativeText
      accessibilityRole="link"
      onPress={() => {
        void Linking.openURL(node.href);
      }}
      style={[styles.link, { color: colors.nativeTint }]}
    >
      {children}
    </NativeText>
  ) : (
    <NativeText style={inlineStyles[node.kind]}>{children}</NativeText>
  );
};

const Inlines = ({ nodes }: { nodes: readonly Inline[] }): ReactNode =>
  nodes.map((node, index) => <InlineView key={index} node={node} />);

const CodeBlock = ({ code }: { code: string }) => {
  const colors = useColors();

  return (
    <ScrollView
      contentContainerStyle={styles.codeContent}
      horizontal
      style={[styles.code, { backgroundColor: colors.nativeFill }]}
    >
      <Text selectable style={styles.codeText}>
        {code}
      </Text>
    </ScrollView>
  );
};

const TableRow = ({
  cells,
  header,
}: {
  cells: readonly (readonly Inline[])[];
  header: readonly (readonly Inline[])[];
}) => {
  const [first = [], ...others] = cells;
  const [only] = others;

  if (only && others.length === 1) {
    return (
      <View accessible style={[styles.tableRow, styles.tableCell]}>
        <Text style={styles.tableLabel}>
          <Inlines nodes={first} />
        </Text>
        <Text style={styles.tableValue} tabular weight="medium">
          <Inlines nodes={only} />
        </Text>
      </View>
    );
  }

  return (
    <View accessible style={styles.tableRow}>
      <Text weight="medium">
        <Inlines nodes={first} />
      </Text>
      {others.map((cell, index) => (
        <View key={index} style={styles.tableCell}>
          <Text size="small" style={styles.tableLabel} tone="muted">
            <Inlines nodes={header[index + 1] ?? []} />
          </Text>
          <Text size="small" style={styles.tableValue} tabular>
            <Inlines nodes={cell} />
          </Text>
        </View>
      ))}
    </View>
  );
};

const Table = ({ header, rows }: Extract<Block, { kind: "table" }>) => {
  const colors = useColors();

  return (
    <View style={[styles.table, { backgroundColor: colors.nativeGroup }]}>
      {rows.map((cells, index) => (
        <View key={index}>
          {index > 0 ? <Separator inset={16} /> : null}
          <TableRow cells={cells} header={header} />
        </View>
      ))}
    </View>
  );
};

const BlockView = ({
  appearance,
  block,
}: {
  appearance: Appearance;
  block: Block;
}): ReactNode => {
  const colors = useColors();

  if (block.kind === "heading") {
    return (
      <Text
        accessibilityRole="header"
        size={block.depth > 2 ? "headline" : "section"}
        style={styles.heading}
        weight="semibold"
      >
        <Inlines nodes={block.children} />
      </Text>
    );
  }

  if (block.kind === "list") {
    const { items, start } = block;

    return (
      <View style={styles.list}>
        {items.map((blocks, index) => (
          <View key={index} style={styles.listRow}>
            <Text
              style={[styles[appearance.size], styles.marker]}
              tabular
              tone="muted"
            >
              {start === null ? "•" : `${start + index}.`}
            </Text>
            <View style={styles.listBody}>
              {blocks.map((child, position) => (
                <BlockView
                  appearance={appearance}
                  block={child}
                  key={position}
                />
              ))}
            </View>
          </View>
        ))}
      </View>
    );
  }

  if (block.kind === "code") {
    return <CodeBlock code={block.text} />;
  }

  if (block.kind === "quote") {
    return (
      <View style={[styles.quote, { borderLeftColor: colors.nativeSeparator }]}>
        {block.blocks.map((child, index) => (
          <BlockView
            appearance={{ ...appearance, isMuted: true }}
            block={child}
            key={index}
          />
        ))}
      </View>
    );
  }

  if (block.kind === "table") {
    return <Table {...block} />;
  }

  if (block.kind === "rule") {
    return <Separator />;
  }

  return (
    <Text
      selectable
      style={styles[appearance.size]}
      tabular
      tone={appearance.isMuted ? "muted" : "default"}
    >
      <Inlines nodes={block.children} />
    </Text>
  );
};

export const Markdown = ({
  children,
  isMuted = false,
  size = "prose",
}: {
  children: string;
  isMuted?: boolean;
  size?: MarkdownSize;
}) => (
  <View style={styles.blocks}>
    {parseMarkdown(children).map((block, index) => (
      <BlockView appearance={{ isMuted, size }} block={block} key={index} />
    ))}
  </View>
);
