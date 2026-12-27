import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  BACKUP_KEY, LEGACY_BACKUP_KEY, LEGACY_PROFILES_KEY, MIGRATION_MARKER_KEY,
  PROFILES_KEY, RECOVERY_KEY, addProfile, createProfile, deleteProfile,
  getProfiles, restoreBackup,
} from '@/lib/storageV2';
import { directionAB, directionBA } from './fixtures';

const values = new Map<string, string>();
const storage = {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => values.set(key, value),
  removeItem: (key: string) => values.delete(key),
};
beforeEach(() => {
  values.clear();
  vi.stubGlobal('window', { localStorage: storage });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('removes only the target, including the previous snapshot', () => {
  const first = createProfile('remove-me', 'A', 'B', '朋友');
  const other = createProfile('keep-me', 'A', 'B', '朋友');
  addProfile(first);
  addProfile(other);
  deleteProfile(first.id);
  expect(restoreBackup().map(p => p.id)).not.toContain(first.id);
  deleteProfile(first.id);
  expect(getProfiles().map(p => p.id)).toEqual([other.id]);
  expect(restoreBackup().map(p => p.id)).not.toContain(first.id);
  expect([...values.values()].join()).not.toContain('remove-me');
});

it('scrubs migrated rows and nested recovery JSON, retaining unrelated failures', () => {
  const broken = { id: 'broken', progress: [{ categoryId: 'caregiving', answers: [{ cardId: 'missing', statuses: ['yes'] }] }] };
  values.set(LEGACY_PROFILES_KEY, JSON.stringify([directionAB, directionBA, broken]));
  getProfiles();
  const recovery = JSON.parse(values.get(RECOVERY_KEY)!);
  recovery.existingRaw = values.get(PROFILES_KEY);
  values.set(RECOVERY_KEY, JSON.stringify(recovery));
  deleteProfile(directionAB.id!);
  for (const key of [PROFILES_KEY, LEGACY_PROFILES_KEY, LEGACY_BACKUP_KEY, RECOVERY_KEY]) {
    expect(values.get(key)).not.toContain(directionAB.id);
    expect(values.get(key)).toContain(directionBA.id);
  }
  expect(JSON.parse(values.get(RECOVERY_KEY)!).failures[0].raw).toEqual(broken);
  values.delete(MIGRATION_MARKER_KEY);
  expect(getProfiles().map(p => p.id)).toEqual([directionBA.id]);
});

it('retains separate legacy profiles without IDs', () => {
  values.set(LEGACY_PROFILES_KEY, JSON.stringify([{ name: 'one' }, { name: 'two' }]));
  const [first, second] = getProfiles();
  expect(second.title).toBe('two');
  deleteProfile(first.id);
  expect([...values.values()].join()).not.toContain('one"');
  expect(getProfiles().map(p => p.title)).toEqual(['two']);
});

it.each([PROFILES_KEY, BACKUP_KEY, RECOVERY_KEY])('refuses unsafe deletion with corrupt %s', key => {
  const profile = createProfile('test', 'A', 'B', '朋友');
  addProfile(profile);
  values.set(key, '{broken');
  const before = new Map(values);
  expect(() => deleteProfile(profile.id)).toThrow();
  expect(values).toEqual(before);
});

it('keeps the primary copy intact when a secondary write fails, then allows retry', () => {
  values.set(LEGACY_PROFILES_KEY, JSON.stringify([directionAB, directionBA]));
  getProfiles();
  vi.spyOn(storage, 'setItem').mockImplementationOnce(() => { throw new Error('quota'); });
  expect(() => deleteProfile(directionAB.id!)).toThrow();
  expect(getProfiles()).toHaveLength(2);
  deleteProfile(directionAB.id!);
  expect([...values.values()].join()).not.toContain(directionAB.id);
});

it('does not guess which unidentified legacy source belongs to an older migration', () => {
  const profile = createProfile('test', 'A', 'B', '朋友');
  profile.provenance = { kind: 'fork', sourceProfileId: 'legacy-v1', forkedAt: profile.createdAt };
  values.set(PROFILES_KEY, JSON.stringify([profile]));
  values.set(LEGACY_PROFILES_KEY, JSON.stringify([{ name: 'old' }]));
  values.set(MIGRATION_MARKER_KEY, '{}');
  const before = new Map(values);
  expect(() => deleteProfile(profile.id)).toThrow();
  expect(values).toEqual(before);
});

it('preserves unrelated invalid rows while deleting a known ID', () => {
  const profile = createProfile('test', 'A', 'B', '朋友');
  const broken = { schemaVersion: 2, id: 'incomplete', field: 'recover me' };
  values.set(PROFILES_KEY, JSON.stringify([profile, broken]));
  deleteProfile(profile.id);
  expect(JSON.parse(values.get(PROFILES_KEY)!)).toEqual([broken]);
});
