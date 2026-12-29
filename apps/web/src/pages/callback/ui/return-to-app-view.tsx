import { Button } from "@freenary/ui/components/button";

import { m } from "@/paraglide/messages.js";

export const ReturnToAppView = ({ appUrl }: { appUrl: string }) => (
  <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
    <h1 className="text-lg font-semibold">{m.bank_callback_app_title()}</h1>
    <p className="text-muted-foreground text-sm">
      {m.bank_callback_app_text()}
    </p>
    <Button asChild>
      <a href={appUrl}>{m.bank_callback_app_open()}</a>
    </Button>
  </main>
);
