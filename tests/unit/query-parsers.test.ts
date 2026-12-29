import { describe, it, expect } from 'vitest';
import { parseQuery } from '../../src/lib/search';

describe('PR5 query parsers — transcript: and combined', () => {
  it('parses transcript: prefix case-insensitive', () => {
    expect(parseQuery('transcript:chai')).toEqual({ isTranscript: true, term: 'chai' });
    expect(parseQuery('Transcript:  hello world')).toEqual({ isTranscript: true, term: 'hello world' });
    expect(parseQuery('transcript:')).toEqual({ isTranscript: true, term: '' });
  });

  it('parses non-transcript queries', () => {
    expect(parseQuery('beach')).toEqual({ isTranscript: false, term: 'beach' });
    expect(parseQuery('  beach  ')).toEqual({ isTranscript: false, term: 'beach' });
  });
});
