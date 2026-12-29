import { useLocalSearchParams } from "expo-router";

import { AddAsset } from "./add-asset";
import { EditAsset } from "./edit-asset";

export const NewAssetPage = () => {
  const { accountId } = useLocalSearchParams<{ accountId?: string }>();

  return accountId === undefined ? (
    <AddAsset />
  ) : (
    <EditAsset accountId={accountId} />
  );
};
