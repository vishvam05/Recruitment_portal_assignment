// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { existsSync } from 'node:fs';
import {
  stages, validateCandidate, isDuplicateEmail, uniqueId, createCandidate,
  updateStage, countByStage, filterCandidates
} from '../src/utils/candidates.js';
import { load, save, newId } from '../src/utils/storage.js';

// Synthetic test data only
const valid = {
  name: 'Test User', email: 'Test.User@Example.com', phone: '',
  role: 'Cloud Engineer', experience: '2 years', skills: 'AWS, Linux'
};
const sample = [
  { id: 'TTG-1', name: 'A', email: 'a@x.com', role: 'Cloud Engineer', skills: 'AWS', status: 'Applied' },
  { id: 'TTG-2', name: 'B', email: 'b@x.com', role: 'Software Developer', skills: 'React', status: 'Screening' },
  { id: 'TTG-3', name: 'C', email: 'c@x.com', role: 'Cloud Engineer', skills: 'Terraform', status: 'Screening' }
];

describe('Required application files', () => {
  ['index.html', 'package.json', 'src/main.jsx', 'src/App.jsx', 'src/styles.css',
   'src/utils/storage.js', 'src/utils/candidates.js'].forEach((f) => {
    it(`${f} exists`, () => expect(existsSync(f)).toBe(true));
  });
});

describe('Candidate registration', () => {
  it('creates a candidate with stage Applied, ID and date', () => {
    const c = createCandidate([], valid, new Date('2026-12-04'));
    expect(c.status).toBe('Applied');
    expect(c.id).toMatch(/^TTG-\d{6}-[A-Z0-9]+$/);
    expect(c.applied).toBe('2026-12-04');
    expect(c.email).toBe('test.user@example.com');
  });
});

describe('Unique reference IDs', () => {
  it('generates 500 different IDs', () => {
    let list = [];
    for (let i = 0; i < 500; i++) list.push({ id: uniqueId(list) });
    expect(new Set(list.map((c) => c.id)).size).toBe(500);
  });
  it('skips an ID that already exists', () => {
    const ids = ['TTG-1', 'TTG-NEW'];
    expect(uniqueId(sample, () => ids.shift())).toBe('TTG-NEW');
  });
  it('blocks duplicate email (case-insensitive)', () => {
    expect(isDuplicateEmail(sample, ' A@X.COM ')).toBe(true);
    expect(isDuplicateEmail(sample, 'new@x.com')).toBe(false);
  });
  it('allows the same email when editing that candidate', () => {
    expect(isDuplicateEmail(sample, 'a@x.com', 'TTG-1')).toBe(false);
  });
});

describe('Stage updates', () => {
  it('supports all five stages', () => {
    expect(stages).toEqual(['Applied', 'Screening', 'Interview Scheduled', 'Selected', 'Rejected']);
  });
  it('updates only the chosen candidate', () => {
    const out = updateStage(sample, 'TTG-1', 'Interview Scheduled');
    expect(out[0].status).toBe('Interview Scheduled');
    expect(out[1].status).toBe('Screening');
  });
  it('rejects an invalid stage', () => {
    expect(() => updateStage(sample, 'TTG-1', 'Hired??')).toThrow();
  });
});

describe('Filtering', () => {
  it('filters by role', () => {
    expect(filterCandidates(sample, { role: 'Cloud Engineer' })).toHaveLength(2);
  });
  it('filters by status', () => {
    expect(filterCandidates(sample, { status: 'Screening' })).toHaveLength(2);
  });
  it('filters by role and status together', () => {
    expect(filterCandidates(sample, { role: 'Cloud Engineer', status: 'Screening' })).toHaveLength(1);
  });
  it('searches by skill', () => {
    expect(filterCandidates(sample, { query: 'terraform' })[0].id).toBe('TTG-3');
  });
});

describe('Stage counts', () => {
  it('counts candidates per stage', () => {
    expect(countByStage(sample)).toEqual({
      Applied: 1, Screening: 2, 'Interview Scheduled': 0, Selected: 0, Rejected: 0
    });
  });
});

describe('Input validation', () => {
  it('accepts a valid form', () => expect(validateCandidate(valid)).toEqual([]));
  it('rejects empty name', () => expect(validateCandidate({ ...valid, name: ' ' })).not.toEqual([]));
  it('rejects bad email', () => expect(validateCandidate({ ...valid, email: 'abc' })).not.toEqual([]));
  it('rejects empty skills', () => expect(validateCandidate({ ...valid, skills: '' })).not.toEqual([]));
});

describe('Browser persistence (localStorage)', () => {
  beforeEach(() => localStorage.clear());
  it('returns [] when nothing is saved', () => expect(load()).toEqual([]));
  it('keeps records after "refresh" (save then load)', () => {
    save(sample);
    expect(load()).toEqual(sample);
  });
  it('survives corrupted storage', () => {
    localStorage.setItem('talentflow_candidates_v1', '{bad json');
    expect(load()).toEqual([]);
  });
  it('newId has the TTG format', () => expect(newId()).toMatch(/^TTG-\d{6}-[A-Z0-9]{1,5}$/));
});
