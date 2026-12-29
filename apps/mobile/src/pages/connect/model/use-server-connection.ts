import { nativeApplicationVersion } from "expo-application";
import { useRef, useState } from "react";
import { Alert, Keyboard } from "react-native";

import { connectServer } from "@/entities/session";
import { m } from "@/paraglide/messages.js";
import { parseServerAddress } from "@/shared/api";

import type { ServerCheck, ServerProblem } from "../lib/server-checks";
import { checkServer } from "./check-server";

type Connection =
  | { readonly kind: "checking"; readonly running: ServerCheck }
  | { readonly kind: "failed"; readonly problem: ServerProblem }
  | { readonly kind: "typing" };

const TYPING: Connection = { kind: "typing" };

const SOURCE_BUILD = "0.0.0";

export const useServerConnection = () => {
  const [address, setAddress] = useState("");
  const [connection, setConnection] = useState<Connection>(TYPING);
  const [isRefused, setIsRefused] = useState(false);
  const attempt = useRef(0);

  const stop = () => {
    attempt.current += 1;
    setConnection(TYPING);
  };

  const connect = async (url: string) => {
    attempt.current += 1;
    const { current } = attempt;
    const isCurrent = () => attempt.current === current;

    setConnection({ kind: "checking", running: "answers" });

    const problem = await checkServer(
      url,
      nativeApplicationVersion ?? SOURCE_BUILD,
      (running) => {
        if (isCurrent()) {
          setConnection({ kind: "checking", running });
        }
      }
    );

    if (!isCurrent()) {
      return;
    }

    if (problem === null) {
      await connectServer(url);

      return;
    }

    setConnection({ kind: "failed", problem });
  };

  const submit = () => {
    const parsed = parseServerAddress(address);

    if (parsed.kind === "invalid") {
      setIsRefused(true);

      return;
    }

    Keyboard.dismiss();

    if (parsed.encrypted) {
      void connect(parsed.url);

      return;
    }

    Alert.alert(m.mobile_connect_http_title(), m.mobile_connect_http_text(), [
      {
        isPreferred: true,
        style: "cancel",
        text: m.mobile_connect_change(),
      },
      {
        onPress: () => {
          void connect(parsed.url);
        },
        text: m.mobile_connect_http_continue(),
      },
    ]);
  };

  return {
    address,
    addressError: isRefused ? m.mobile_connect_address_invalid() : undefined,
    connection,
    stop,
    submit,
    type: (typed: string) => {
      setAddress(typed);
      setIsRefused(false);
    },
    webUrl: () => {
      const parsed = parseServerAddress(address);

      return parsed.kind === "valid" ? parsed.url : null;
    },
  };
};
