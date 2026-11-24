import NetInfo from "@react-native-community/netinfo";

export {
  clearActiveAccount,
  clearSavedSignedInUser,
  getSignedInUser,
  initDatabase,
  saveSignedInUser,
  setActiveAccount,
} from "./database";
export { syncNow } from "./sync";

export function onReconnect(listener: () => void) {
  return NetInfo.addEventListener((state) => {
    if (state.isConnected) listener();
  });
}
