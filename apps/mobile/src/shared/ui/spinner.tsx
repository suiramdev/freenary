import { ActivityIndicator } from "react-native";

export const Spinner = ({ color }: { color: string }) => (
  <ActivityIndicator color={color} size="small" />
);
