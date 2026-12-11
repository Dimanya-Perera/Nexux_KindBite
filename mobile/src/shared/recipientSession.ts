import { useSyncExternalStore } from 'react';

export type Collection = 'pickup' | 'delivery';
type Claim = { method: Collection; id: string; cancelUntil: number };
type RecipientSession = {
  verified: boolean;
  claim: Claim | null;
  cancelledAt: number | null;
};
let session: RecipientSession = {
  verified: false,
  claim: null,
  cancelledAt: null,
};
const listeners = new Set<() => void>();
function publish(next: RecipientSession) {
  session = next;
  listeners.forEach((listener) => listener());
}
// The role preview supplies a fictional verified recipient until account verification is connected.
export function enterRolePreview(role: string) {
  const verified = role === 'recipient';
  if (verified !== session.verified)
    publish({ verified, claim: null, cancelledAt: null });
}
export function confirmClaim(method: Collection) {
  if (!session.verified || session.claim) return;
  publish({
    ...session,
    claim: { method, id: 'KB-2048', cancelUntil: Date.now() + 180_000 },
    cancelledAt: null,
  });
}
export function cancelClaim() {
  const now = Date.now();
  if (!session.claim || now >= session.claim.cancelUntil) return false;
  publish({ ...session, claim: null, cancelledAt: now });
  return true;
}
export function dismissCancellation(cancelledAt: number) {
  if (session.cancelledAt === cancelledAt)
    publish({ ...session, cancelledAt: null });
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
