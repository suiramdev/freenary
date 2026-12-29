import preview from "#.storybook/preview";
import { ReturnToAppView } from "@/pages/callback/ui/return-to-app-view";

const meta = preview.meta({
  args: { appUrl: "freenary://bank-callback/mock" },
  component: ReturnToAppView,
  title: "App/Pages/Callback/Return to the app",
});

export const Default = meta.story({});
