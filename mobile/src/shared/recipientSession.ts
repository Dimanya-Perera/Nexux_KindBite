import { useSyncExternalStore } from 'react';

export type Collection = 'pickup' | 'delivery';
type Claim = { method: Collection; id: string };
type RecipientSession = { verified: boolean; claim: Claim | null };
let session: RecipientSession = { verified: false, claim: null };
const listeners = new Set<() => void>();
function publish(next: RecipientSession) {
  session = next;
  listeners.forEach((listener) => listener());
}
// The role preview supplies a fictional verified recipient until account verification is connected.
export function enterRolePreview(role: string) {
  const verified = role === 'recipient';
  if (verified !== session.verified) publish({ verified, claim: null });
}
export function confirmClaim(method: Collection) {
  if (!session.verified || session.claim) return;
  publish({ ...session, claim: { method, id: 'KB-2048' } });
}
export function cancelClaim() {
  publish({ ...session, claim: null });
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function useRecipientSession() {
  return useSyncExternalStore(
    subscribe,
    () => session,
    () => session,
  );
}
