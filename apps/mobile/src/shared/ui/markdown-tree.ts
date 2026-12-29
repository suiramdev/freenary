import { marked } from "marked";
import type { MarkedToken, Token, Tokens } from "marked";

export type Inline =
  | { readonly children: readonly Inline[]; readonly kind: InlineStyle }
  | {
      readonly children: readonly Inline[];
      readonly href: string;
      readonly kind: "link";
    }
  | { readonly kind: "code"; readonly text: string }
  | { readonly kind: "text"; readonly text: string };

export type InlineStyle = "italic" | "strong" | "struck";

export type Block =
  | {
      readonly children: readonly Inline[];
      readonly depth: number;
      readonly kind: "heading";
    }
  | { readonly children: readonly Inline[]; readonly kind: "paragraph" }
  | {
      readonly items: readonly (readonly Block[])[];
      readonly kind: "list";
      readonly start: number | null;
    }
  | { readonly kind: "code"; readonly text: string }
  | { readonly blocks: readonly Block[]; readonly kind: "quote" }
  | {
      readonly header: readonly (readonly Inline[])[];
      readonly kind: "table";
      readonly rows: readonly (readonly (readonly Inline[])[])[];
    }
  | { readonly kind: "rule" };

const SAFE_LINK = /^(?:https?|mailto):/iu;

const CHECKED = "\u2611 ";

const UNCHECKED = "\u2610 ";

const INLINE_STYLES = {
  del: "struck",
  em: "italic",
  strong: "strong",
} as const satisfies Record<string, InlineStyle>;

const text = (content: string): Inline => ({ kind: "text", text: content });

const known = (tokens: readonly Token[]): readonly MarkedToken[] => {
  // SAFETY: no extension is registered, so the lexer only emits the tokens marked documents.
  const documented = tokens as readonly MarkedToken[];

  return documented;
};

const inlinesOf = (tokens: readonly Token[]): Inline[] =>
  known(tokens).flatMap((token) => {
    if (
      token.type === "del" ||
      token.type === "em" ||
      token.type === "strong"
    ) {
      return [
        { children: inlinesOf(token.tokens), kind: INLINE_STYLES[token.type] },
      ];
    }

    if (token.type === "link") {
      const children = inlinesOf(token.tokens);

      return SAFE_LINK.test(token.href)
        ? [{ children, href: token.href, kind: "link" }]
        : children;
    }

    if (token.type === "text") {
      return token.tokens ? inlinesOf(token.tokens) : [text(token.text)];
    }

    if (token.type === "codespan") {
      return [{ kind: "code", text: token.text }];
    }

    if (token.type === "checkbox") {
      return [text(token.checked ? CHECKED : UNCHECKED)];
    }

    if (token.type === "br") {
      return [text("\n")];
    }

    return token.type === "escape" || token.type === "html"
      ? [text(token.text)]
      : [];
  });

const tableOf = ({ header, rows }: Tokens.Table): Block => ({
  header: header.map((cell) => inlinesOf(cell.tokens)),
  kind: "table",
  rows: rows.map((row) => row.map((cell) => inlinesOf(cell.tokens))),
});

const blocksOf = (tokens: readonly Token[]): Block[] => {
  const blocks: Block[] = [];

  for (const token of known(tokens)) {
    const previous = blocks.at(-1);

    if (token.type === "heading") {
      blocks.push({
        children: inlinesOf(token.tokens),
        depth: token.depth,
        kind: "heading",
      });
    } else if (token.type === "list") {
      blocks.push({
        items: token.items.map((entry) => blocksOf(entry.tokens)),
        kind: "list",
        start: token.ordered ? Number(token.start) : null,
      });
    } else if (token.type === "blockquote") {
      blocks.push({ blocks: blocksOf(token.tokens), kind: "quote" });
    } else if (token.type === "code") {
      blocks.push({ kind: "code", text: token.text });
    } else if (token.type === "table") {
      blocks.push(tableOf(token));
    } else if (token.type === "hr") {
      blocks.push({ kind: "rule" });
    } else if (token.type === "text" && previous?.kind === "paragraph") {
      blocks.splice(-1, 1, {
        children: [...previous.children, ...inlinesOf([token])],
        kind: "paragraph",
      });
    } else {
      const children = inlinesOf(
        token.type === "paragraph" ? token.tokens : [token]
      );

      if (children.length > 0) {
        blocks.push({ children, kind: "paragraph" });
      }
    }
  }

  return blocks;
};

export const parseMarkdown = (source: string): Block[] =>
  blocksOf(marked.lexer(source));
