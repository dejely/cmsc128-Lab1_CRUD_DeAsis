// The browser validates its saved token with the API on each page load.
// Account and task data stay on the server.
export async function initDatabase() {}
export async function getSignedInUser() { return null; }
export async function saveSignedInUser() {}
export async function setActiveAccount() {}
export async function clearActiveAccount() {}
export async function clearSavedSignedInUser() {}
export async function syncNow() {}

export function onReconnect() {
  return () => {};
}
