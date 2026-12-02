/**
 * Generates docs/choreography-validation.md from the pattern data.
 * Run: npm run docs:validation
 */
import { writeFileSync } from 'node:fs';
import { PATTERNS } from '../src/data/patterns';
import { validatePattern } from '../src/engine/validate';
import { countRows, endsText, netRotationText } from '../src/lib/describe';

test('generate choreography-validation.md', () => {
  const L: string[] = [];
  L.push('# Choreography validation report', '');
  L.push('_Generated from the pattern data by `scripts/gen-validation-doc.test.ts`. Do not edit by hand; edit the pattern files and regenerate._', '');
  L.push('**Read this first.** “Validated” here means the automated checks in `src/engine/validate.ts` found no internal inconsistency: feet alternate correctly, only free feet move, nothing teleports, every count is present, rotations are continuous and in the stated direction, and end states match. **That does not mean the dance instruction is correct.** Positions and distances are estimates built from written sources. No pattern has been reviewed by a qualified instructor, and none is marked Instructor-reviewed.', '');
  L.push('## Status meanings', '');
  L.push('- **Draft** — encoded from limited sources (often names, counts and turn directions only); the convention is the author’s best reading.');
  L.push('- **Source-reviewed** — checked against at least one written source with per-role footwork.');
  L.push('- **Cross-referenced** — checked against two or more independent sources; where they disagree, one convention is chosen and the alternatives are listed.');
  L.push('- **Instructor-reviewed** — reviewed by a qualified human instructor. *Not used anywhere yet; the validator rejects it.*', '');
  L.push('## Summary', '', '| # | Pattern | Level | Beats | Status | Leader turn | Follower turn | Errors | Warnings | Sources |', '|---|---|---|---|---|---|---|---|---|---|');
  for (const p of PATTERNS) {
    const iss = validatePattern(p);
    L.push(`| ${p.number} | [${p.name}](#${p.id}) | ${p.level} | ${p.totalBeats} | ${p.status} | ${netRotationText(p, 'leader')} | ${netRotationText(p, 'follower')} | ${iss.filter((i) => i.severity === 'error').length} | ${iss.filter((i) => i.severity === 'warning').length} | ${p.sources.length} |`);
  }
  L.push('');
  for (const p of PATTERNS) {
    L.push(`## <a id="${p.id}"></a>${p.number} · ${p.name}`, '');
    L.push(`**Status:** ${p.status} · **Level:** ${p.level} · **Rhythm:** ${p.rhythmLabel} · **Hold:** ${p.start.hold} → ${p.end.hold}`, '');
    L.push(p.summary, '');
    L.push(`**Geometry.** ${p.geometry} ${endsText(p)}`, '');
    L.push(`**Convention chosen.** ${p.convention}`, '');
    for (const role of ['leader', 'follower'] as const) {
      if (p.soloRoles && !p.soloRoles.includes(role)) continue;
      L.push(`**${role === 'leader' ? 'Leader' : 'Follower'} count by count**`, '', '| Count | Moving | Supporting | Direction | Weight | Rotation | Instruction |', '|---|---|---|---|---|---|---|');
      for (const r of countRows(p, role)) L.push(`| ${r.count} | ${r.moving} | ${r.supporting} | ${r.direction} | ${r.weight} | ${r.rotation} | ${r.instruction} |`);
      L.push('');
    }
    if (p.uncertainties.length) L.push('**Uncertainties / needs instructor review**', '', ...p.uncertainties.map((u) => `- ${u}`), '');
    if (p.variations.length) L.push('**Variations (not shown)**', '', ...p.variations.map((v) => `- **${v.name}** — ${v.description}`), '');
    if (p.notes.length) L.push('**Notes**', '', ...p.notes.map((n) => `- ${n}`), '');
    L.push('**Sources**', '', ...p.sources.map((s) => `- [${s.id}] [${s.title}](${s.url})${s.note ? ` — ${s.note}` : ''}`), '');
    const iss = validatePattern(p);
    L.push(`**Automated checks:** ${iss.length ? iss.map((i) => `${i.severity} \`${i.code}\`: ${i.message}`).join('; ') : 'no errors, no warnings'}.`, '');
  }
  writeFileSync('docs/choreography-validation.md', L.join('\n'));
});
