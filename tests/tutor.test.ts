import { describe, expect, it } from 'vitest';
import { generateGroundedAnswer, retrieveCitations, tokenize } from '@/lib/tutor';

describe('tutor — tokenization', () => {
  it('strips stop words and punctuation', () => {
    const tokens = tokenize('What is the equalizer Q factor?');
    expect(tokens).toContain('equalizer');
    expect(tokens).toContain('factor');
    expect(tokens).not.toContain('what');
    expect(tokens).not.toContain('the');
  });

  it('keeps Sinhala and Tamil terms', () => {
    expect(tokenize('සමීකරණය ගැන පැහැදිලි කරන්න')).toContain('සමීකරණය');
    expect(tokenize('அமுக்கம் பற்றி விளக்கவும்')).toContain('அமுக்கம்');
  });
});

describe('tutor — retrieval', () => {
  it('retrieves the sampling chapter for sampling questions', () => {
    const cites = retrieveCitations('Why is 44.1 kHz used for sampling? What about Nyquist and aliasing?');
    expect(cites.length).toBeGreaterThan(0);
    expect(cites.some((c) => c.chapterSlug === 'sampling-and-quantization')).toBe(true);
    for (const c of cites) {
      expect(c.chapterSlug).toBeTruthy();
      expect(c.sectionKey).toBeTruthy();
      expect(c.relevance).toBeGreaterThan(0);
    }
  });

  it('retrieves the EQ chapter for EQ questions', () => {
    const cites = retrieveCitations('How does a peaking EQ band and its Q work?');
    expect(cites.some((c) => c.chapterSlug === 'eq-fundamentals')).toBe(true);
  });

  it('retrieves the compression chapter for dynamics questions', () => {
    const cites = retrieveCitations('Explain compressor threshold, ratio, attack and release');
    expect(cites.some((c) => c.chapterSlug === 'compression-dynamics')).toBe(true);
  });

  it('returns nothing for unrelated questions', () => {
    expect(retrieveCitations('zzzz completely unrelated gibberish qwxyz')).toEqual([]);
  });
});

describe('tutor — grounded answers', () => {
  it('answers grounded questions with citations and local mode', () => {
    const answer = generateGroundedAnswer('What causes room modes in a studio?', 'en');
    expect(answer.grounded).toBe(true);
    expect(answer.mode).toBe('local-grounded');
    expect(answer.citations.length).toBeGreaterThan(0);
    expect(answer.content.length).toBeGreaterThan(50);
    expect(answer.content).toContain(answer.citations[0].chapterTitle);
  });

  it('supports Sinhala and Tamil locales', () => {
    const si = generateGroundedAnswer('සමීකරණය ගැන පැහැදිලි කරන්න', 'si');
    const ta = generateGroundedAnswer('அமுக்கம் பற்றி விளக்கவும்', 'ta');
    expect(si.grounded).toBe(true);
    expect(ta.grounded).toBe(true);
    expect(si.citations.length).toBeGreaterThan(0);
    expect(ta.citations.length).toBeGreaterThan(0);
  });

  it('returns a graceful non-grounded answer for nonsense', () => {
    const answer = generateGroundedAnswer('qwxyz gibberish zzzzz', 'en');
    expect(answer.grounded).toBe(false);
    expect(answer.citations).toEqual([]);
    expect(answer.content.length).toBeGreaterThan(10);
  });

  it('never invents remote provider mode', () => {
    const answer = generateGroundedAnswer('How are major scales built?', 'en');
    expect(answer.mode).toBe('local-grounded');
  });
});
