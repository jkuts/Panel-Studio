// Validates a panel QC report (story/<story>/quality-control/reports/mNN.json) before it is used.
// Usage: node comfy/scripts/qc-validate.mjs <report.json> [...more]
import { readFileSync } from 'node:fs';

const WEIGHTS = { anatomy_hands: 20, object_geometry: 20, character_consistency: 20, perspective_composition: 15, visual_artifacts: 10, lighting_colour: 10, text_cleanliness: 5 };
// APPROVED = a person signed off (only a human sets it; a score never does). It needs approved_by and approved_file.
const STATUS = ['PASS', 'FAIL', 'NEEDS_REVIEW', 'APPROVED'];
const SEVERITY = ['low', 'medium', 'high', 'critical'];

function check(r) {
  const errs = [];
  const need = (cond, msg) => { if (!cond) errs.push(msg); };
  need(/^m\d{2}(_v\d+)?$/.test(r.panel_id ?? ''), 'panel_id must look like m06');
  need(STATUS.includes(r.status), `status must be one of ${STATUS}`);
  need(typeof r.requires_correction === 'boolean', 'requires_correction must be true/false');
  let sum = 0;
  for (const [k, max] of Object.entries(WEIGHTS)) {
    const v = r.scores?.[k];
    need(Number.isFinite(v) && v >= 0 && v <= max, `scores.${k} must be 0..${max}`);
    sum += v ?? 0;
  }
  need(r.overall_score === sum, `overall_score ${r.overall_score} must equal the sum of scores (${sum})`);
  need(Array.isArray(r.issues), 'issues must be an array');
  const ids = new Set();
  for (const i of r.issues ?? []) {
    need(!ids.has(i.id), `duplicate issue id ${i.id}`); ids.add(i.id);
    need(SEVERITY.includes(i.severity), `${i.id}: severity must be one of ${SEVERITY}`);
    need(i.confidence >= 0 && i.confidence <= 1, `${i.id}: confidence must be 0..1`);
    const L = i.location ?? {};
    for (const k of ['x', 'y', 'width', 'height']) need(Number.isFinite(L[k]) && L[k] >= 0 && L[k] <= 1, `${i.id}: location.${k} must be 0..1`);
    need(L.x + L.width <= 1.0001 && L.y + L.height <= 1.0001, `${i.id}: box runs past the image edge`);
    need(L.width > 0 && L.height > 0, `${i.id}: box must have size`);
    need(typeof i.description === 'string' && i.description.length > 10, `${i.id}: needs a description`);
  }
  // Approval rule from the QC guide: 90+ passes only with no high or critical issues.
  const severe = (r.issues ?? []).some(i => ['high', 'critical'].includes(i.severity));
  if (r.status === 'PASS') need(sum >= 90 && !severe, 'PASS needs a score of 90+ and no high/critical issues');
  if (r.status === 'APPROVED') {
    need(typeof r.approved_by === 'string' && r.approved_by.length > 0, 'APPROVED needs approved_by (the person who signed off)');
    need(typeof r.approved_file === 'string' && r.approved_file.length > 0, 'APPROVED needs approved_file');
  }
  need(Number.isInteger(r.attempts) && r.attempts <= (r.max_attempts ?? 3), 'attempts must not exceed max_attempts');
  return { errs, sum, severe };
}

let bad = 0;
for (const f of process.argv.slice(2)) {
  let r;
  try { r = JSON.parse(readFileSync(f, 'utf8')); } catch (e) { console.log(`${f}: not valid JSON (${e.message})`); bad++; continue; }
  const { errs, sum, severe } = check(r);
  if (errs.length) { bad++; console.log(`${f}: INVALID`); errs.forEach(e => console.log('  - ' + e)); }
  else console.log(`${f}: valid · ${r.status} · ${sum}/100 · ${r.issues.length} issue(s)${severe ? ' · has high/critical' : ''}`);
}
process.exit(bad ? 1 : 0);
