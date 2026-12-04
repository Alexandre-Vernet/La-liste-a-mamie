import {
  frequentSuggestions,
  incrementFrequency,
  MIN_FREQUENT_COUNT,
  parseStoredFrequencies,
} from './grocery-frequency';

describe('parseStoredFrequencies', () => {
  it('should return valid entries unchanged', () => {
    const stored = { pain: { name: 'pain', count: 4 }, lait: { name: 'lait', count: 1 } };

    expect(parseStoredFrequencies(JSON.stringify(stored))).toEqual(stored);
  });

  it('should return an empty record when nothing is stored', () => {
    expect(parseStoredFrequencies(null)).toEqual({});
  });

  it('should return an empty record for invalid JSON', () => {
    expect(parseStoredFrequencies('{not json')).toEqual({});
  });

  it('should return an empty record when the stored value is not a plain object', () => {
    expect(parseStoredFrequencies('[1,2,3]')).toEqual({});
    expect(parseStoredFrequencies('42')).toEqual({});
    expect(parseStoredFrequencies('null')).toEqual({});
  });

  it('should drop entries without a usable name or count', () => {
    const stored = JSON.stringify({
      a: null,
      b: { name: '   ', count: 3 },
      c: { name: 'pain', count: 0 },
      d: { name: 'pain', count: -2 },
      e: { name: 12, count: 3 },
      f: { name: 'lait', count: 2 },
    });

    expect(Object.keys(parseStoredFrequencies(stored))).toEqual(['f']);
  });

  it('should round a non-integer count', () => {
    const stored = JSON.stringify({ pain: { name: 'pain', count: 2.6 } });

    expect(parseStoredFrequencies(stored)['pain'].count).toBe(3);
  });
});

describe('incrementFrequency', () => {
  it('should start a new entry at count 1', () => {
    const frequencies = incrementFrequency({}, 'Pain');

    expect(frequencies['pain']).toEqual({ name: 'Pain', count: 1 });
  });

  it('should increment an existing entry regardless of casing', () => {
    const once = incrementFrequency({}, 'pain');
    const twice = incrementFrequency(once, 'PAIN');

    expect(twice['pain']).toEqual({ name: 'PAIN', count: 2 });
  });

  it('should not mutate names tracked under a different key', () => {
    const frequencies = incrementFrequency(incrementFrequency({}, 'pain'), 'lait');

    expect(Object.keys(frequencies)).toEqual(['pain', 'lait']);
  });
});

describe('frequentSuggestions', () => {
  it('should only suggest products added at least MIN_FREQUENT_COUNT times', () => {
    let frequencies = incrementFrequency({}, 'pain');
    frequencies = incrementFrequency(frequencies, 'pain');

    expect(frequentSuggestions(frequencies, new Set())).toEqual([]);

    frequencies = incrementFrequency(frequencies, 'pain');
    expect(MIN_FREQUENT_COUNT).toBe(3);
    expect(frequentSuggestions(frequencies, new Set())).toEqual(['pain']);
  });

  it('should exclude names already on the list', () => {
    let frequencies = incrementFrequency({}, 'pain');
    frequencies = incrementFrequency(frequencies, 'pain');
    frequencies = incrementFrequency(frequencies, 'pain');

    expect(frequentSuggestions(frequencies, new Set(['pain']))).toEqual([]);
  });

  it('should sort from the most to the least frequent', () => {
    let frequencies: ReturnType<typeof incrementFrequency> = {};

    for (let i = 0; i < 3; i++) {
      frequencies = incrementFrequency(frequencies, 'pain');
    }

    for (let i = 0; i < 5; i++) {
      frequencies = incrementFrequency(frequencies, 'lait');
    }

    expect(frequentSuggestions(frequencies, new Set())).toEqual(['lait', 'pain']);
  });
});
