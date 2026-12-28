// In-memory test double. No Firebase SDK or real account is used.
const user = { uid: 'tester' };
const mock = window.mock;
export const initializeApp = () => ({});
export const getFirestore = () => ({});
export const getAuth = () => mock;
export const GoogleAuthProvider = class {};
export function onAuthStateChanged(auth, notify) {
  auth.notify = notify;
  notify(auth.currentUser);
}
export async function signInWithPopup(auth) {
  auth.popups++;
  if (auth.holdLogin) await new Promise(resolve => { auth.continueLogin = resolve; });
  if (auth.error) throw { code: auth.error };
  auth.currentUser = user;
  auth.notify(user);
  return { user };
}
export function signOut(auth) {
  auth.currentUser = null;
  auth.notify(null);
}
export const collection = (_, name) => name;
export const query = name => name;
export const orderBy = () => {};
export const where = () => {};
export const limit = () => {};
export const doc = (_, ...parts) => ({ path: parts.join('/') });
export const increment = n => n;
export const serverTimestamp = () => 1;
export function onSnapshot(ref, notify) {
  if (ref.path === 'stats/waitlist') {
    mock.subscriptions++;
    mock.refresh = () => notify({ exists: () => true, data: () => ({ count: mock.count }) });
    mock.refresh();
  } else if (ref.path === 'waitlist/tester') {
    mock.membership = pending => notify({ exists: () => pending || mock.member,
      metadata: { hasPendingWrites: pending } });
    mock.membership(false);
  } else notify({ docs: [] });
  return () => {};
}
export async function getDoc(ref) {
  if (ref.path !== 'waitlist/tester') throw Error('Unexpected read');
  return { exists: () => mock.member };
}
export function writeBatch() {
  let entry, change;
  return {
    set(ref, data) { if (ref.path === 'waitlist/tester') entry = data; },
    update(ref, data) { if (ref.path === 'stats/waitlist') change = data.count; },
    async commit() {
      mock.attempts++;
      if (entry?.ownerId !== user.uid || change !== 1) throw Error('Invalid batch');
      mock.membership(true);
      if (mock.holdWrite) await new Promise(resolve => { mock.finish = resolve; });
      if (mock.reject) {
        mock.membership(false);
        throw Error('permission denied');
      }
      mock.member = true;
      mock.count += change;
      mock.refresh();
      mock.membership(false);
    },
  };
}
