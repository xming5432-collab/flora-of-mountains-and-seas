// Seeds / syncs concept cards from content/concepts.json into Firestore.
//
//   npm run seed
//
// - New concepts are created with voteCount = 0.
// - Existing concepts get their text/image fields updated; voteCount is preserved.
// - Also ensures the public waitlist counter document (stats/waitlist) exists.
//
// Uses your gcloud credentials (Firestore REST API) — these writes are
// administrative and are not subject to the browser security rules.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const cfg = JSON.parse(readFileSync(new URL('../firebase-applet-config.json', import.meta.url), 'utf8'));
const concepts = JSON.parse(readFileSync(new URL('../content/concepts.json', import.meta.url), 'utf8'));

const CONTENT_FIELDS = ['title', 'titleZh', 'description', 'descriptionZh', 'imageUrl', 'imageAlt', 'imageAltZh', 'order'];
const token = execFileSync('gcloud', ['auth', 'print-access-token', '--quiet'], { encoding: 'utf8' }).trim();
const base = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents`;
const headers = {
  Authorization: `Bearer ${token}`,
  'Content-Type': 'application/json',
  'X-Goog-User-Project': cfg.projectId,
};

const toValue = (v) => (typeof v === 'number' ? { integerValue: String(Math.trunc(v)) } : { stringValue: String(v) });
const toFields = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, toValue(v)]));

async function upsert(path, data, counterField) {
  const created = await fetch(`${base}/${path}?currentDocument.exists=false`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ fields: toFields({ ...data, [counterField]: 0 }) }),
  });
  if (created.ok) return 'created';
  const body = await created.text();
  const alreadyExists = created.status === 409 || /ALREADY_EXISTS|FAILED_PRECONDITION/.test(body);
  if (!alreadyExists) throw new Error(`${path}: ${created.status} ${body}`);

  const keys = Object.keys(data);
  if (keys.length === 0) return 'exists';
  const mask = keys.map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join('&');
  const updated = await fetch(`${base}/${path}?${mask}&currentDocument.exists=true`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ fields: toFields(data) }),
  });
  if (!updated.ok) throw new Error(`${path}: ${updated.status} ${await updated.text()}`);
  return 'updated';
}

for (const c of concepts) {
  if (!/^[a-z0-9-]{1,60}$/.test(c.id)) throw new Error(`Invalid concept id "${c.id}" (use lowercase letters, digits, hyphens)`);
  const data = Object.fromEntries(CONTENT_FIELDS.filter((k) => c[k] !== undefined).map((k) => [k, c[k]]));
  console.log(`concepts/${c.id}: ${await upsert(`concepts/${c.id}`, data, 'voteCount')}`);
}
console.log(`stats/waitlist: ${await upsert('stats/waitlist', {}, 'count')}`);
