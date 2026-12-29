import type { UIMessage } from "ai";

const CODE_FENCE = /```[\s\S]*?(?:```|$)/gu;
const EMPHASIS = /\*\*|__|`/gu;

export const replyText = (message: UIMessage | undefined): string =>
  message?.role === "assistant"
    ? message.parts
        .flatMap((part) => (part.type === "text" ? [part.text] : []))
        .join("\n")
        .replaceAll(CODE_FENCE, "")
        .replaceAll(EMPHASIS, "")
        .trim()
    : "";
