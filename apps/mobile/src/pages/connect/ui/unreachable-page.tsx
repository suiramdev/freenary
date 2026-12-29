import { useState } from "react";

import { changeServer, refreshViewer } from "@/entities/session";
import { m } from "@/paraglide/messages.js";
import { server, serverHost } from "@/shared/api";
import { BrandAvatar, Button, FormScreen, ScreenHeading } from "@/shared/ui";

const AVATAR_SIZE = 64;

export const UnreachablePage = () => {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    setIsRetrying(true);
    await refreshViewer();
    setIsRetrying(false);
  };

  return (
    <FormScreen
      footer={
        <>
          <Button
            label={m.auth_retry()}
            loading={isRetrying}
            onPress={handleRetry}
          />
          <Button
            label={m.mobile_connect_other_server()}
            onPress={changeServer}
            variant="ghost"
          />
        </>
      }
      hasHeader={false}
    >
      <BrandAvatar size={AVATAR_SIZE} state="error" />
      <ScreenHeading
        text={m.mobile_connect_offline_text({
          host: serverHost(server.url() ?? ""),
        })}
        title={m.mobile_connect_offline_title()}
      />
    </FormScreen>
  );
};
