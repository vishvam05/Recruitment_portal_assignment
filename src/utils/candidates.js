// Pure recruitment logic (no React), so it can be unit tested.
import { newId } from './storage.js';

export const stages = ['Applied', 'Screening', 'Interview Scheduled', 'Selected', 'Rejected'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns a list of error messages; empty list = valid.
export function validateCandidate(form) {
  const errors = [];
  if (!form.name?.trim()) errors.push('Candidate name is required.');
  if (!EMAIL_RE.test(form.email?.trim() || '')) errors.push('A valid email address is required.');
  if (!form.role?.trim()) errors.push('Applied role is required.');
  if (!String(form.experience ?? '').trim()) errors.push('Experience is required.');
  if (!form.skills?.trim()) errors.push('Skills are required.');
  return errors;
}

// True if another candidate (not the one being edited) already uses this email.
export function isDuplicateEmail(candidates, email, editingId = null) {
  const e = email.trim().toLowerCase();
  return candidates.some((c) => c.email.toLowerCase() === e && c.id !== editingId);
}

// Generates a reference ID that does not already exist in the list.
export function uniqueId(candidates, generate = newId) {
  const used = new Set(candidates.map((c) => c.id));
  let id;
  do { id = generate(); } while (used.has(id));
  return id;
}

export function createCandidate(candidates, form, today = new Date()) {
  return {
    ...form,
    email: form.email.trim().toLowerCase(),
    id: uniqueId(candidates),
    status: 'Applied',
    applied: today.toISOString().slice(0, 10)
  };
}

export function updateStage(candidates, id, nextStatus) {
  if (!stages.includes(nextStatus)) throw new Error(`Invalid stage: ${nextStatus}`);
  return candidates.map((c) => (c.id === id ? { ...c, status: nextStatus } : c));
}

export function countByStage(candidates) {
  const counts = Object.fromEntries(stages.map((s) => [s, 0]));
  candidates.forEach((c) => { if (c.status in counts) counts[c.status] += 1; });
  return counts;
}

export function filterCandidates(candidates, { query = '', status = 'All statuses', role = 'All roles' } = {}) {
  const term = query.trim().toLowerCase();
  return candidates.filter((c) => {
    const matchesSearch = !term || [c.name, c.id, c.email, c.role, c.skills]
      .some((v) => (v || '').toLowerCase().includes(term));
    const matchesStatus = status === 'All statuses' || c.status === status;
    const matchesRole = role === 'All roles' || c.role === role;
    return matchesSearch && matchesStatus && matchesRole;
  });
}
