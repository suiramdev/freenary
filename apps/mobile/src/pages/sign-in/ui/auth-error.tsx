import { Banner } from "@/shared/ui";

export const AuthError = ({ message }: { message: string | undefined }) =>
  message === undefined ? null : <Banner title={message} tone="error" />;
