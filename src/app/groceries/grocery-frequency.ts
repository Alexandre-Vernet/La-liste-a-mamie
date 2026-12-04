import { normalize } from './grocery-dictionary';

export const MIN_FREQUENT_COUNT = 3;
const MAX_FREQUENT_SUGGESTIONS = 8;

export interface FrequencyEntry {
  readonly name: string;
  readonly count: number;
}

export type FrequencyRecord = Readonly<Record<string, FrequencyEntry>>;

interface StoredFrequencyEntryCandidate {
  readonly name?: unknown;
  readonly count?: unknown;
}

/**
 * Reads back the add-frequency counters stored in localStorage without
 * trusting them: the data may come from an older version of the app
 * (missing field) or have been corrupted. An entry without a usable name
 * or count is discarded.
 */
export function parseStoredFrequencies(raw: string | null): FrequencyRecord {
  const parsed = safeJsonParse(raw);

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return {};
  }

  const entries: Record<string, FrequencyEntry> = {};

  for (const [key, value] of Object.entries(parsed)) {
    const entry = toFrequencyEntry(value);

    if (entry) {
      entries[key] = entry;
    }
  }

  return entries;
}

/** Bumps the counter for `name`, keyed by its normalized form so casing doesn't split counts. */
export function incrementFrequency(frequencies: FrequencyRecord, name: string): FrequencyRecord {
  const key = normalize(name);
  const count = (frequencies[key]?.count ?? 0) + 1;

  return { ...frequencies, [key]: { name, count } };
}

/**
 * Most-added products not currently on the list, from most to least frequent.
 * A product only qualifies once it has been added at least `MIN_FREQUENT_COUNT`
 * times, so a single add isn't mistaken for a habit.
 */
export function frequentSuggestions(
  frequencies: FrequencyRecord,
  excludedNames: ReadonlySet<string>,
): readonly string[] {
  return Object.entries(frequencies)
    .filter(([key, entry]) => entry.count >= MIN_FREQUENT_COUNT && !excludedNames.has(key))
    .sort(([, a], [, b]) => b.count - a.count)
    .slice(0, MAX_FREQUENT_SUGGESTIONS)
    .map(([, entry]) => entry.name);
}

function safeJsonParse(raw: string | null): unknown {
  if (raw === null) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function toFrequencyEntry(value: unknown): FrequencyEntry | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }

  const candidate = value as StoredFrequencyEntryCandidate;
  const name = typeof candidate.name === 'string' ? candidate.name.trim() : '';

  if (!name) {
    return null;
  }

  const count = toCount(candidate.count);

  if (count === null) {
    return null;
  }

  return { name, count };
}

function toCount(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 1) {
    return null;
  }

  return Math.round(value);
}
