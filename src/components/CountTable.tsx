import type { PatternDefinition, Role } from '../engine/types';
import { countRows, roleName } from '../lib/describe';

interface Props {
  pattern: PatternDefinition;
  role: Role;
  activeBeat?: number;
  onSelect?: (beat: number) => void;
  compact?: boolean;
}

export function CountTable({ pattern, role, activeBeat, onSelect, compact }: Props) {
  const rows = countRows(pattern, role);
  return (
    <div className={`table-wrap table-${role}`}>
      <table className={`count-table ${compact ? 'compact' : ''}`}>
        <caption>
          <span className={`role-dot role-${role}`} aria-hidden /> {roleName(role)} — {pattern.name}, {pattern.rhythmLabel}
        </caption>
        <thead>
          <tr>
            <th scope="col">Count</th>
            <th scope="col">Moving foot</th>
            <th scope="col">Supporting</th>
            <th scope="col">Direction</th>
            {!compact && <th scope="col">Placement</th>}
            <th scope="col">Weight</th>
            <th scope="col">Facing</th>
            <th scope="col">Rotation</th>
            {!compact && <th scope="col">Connection</th>}
            <th scope="col">Instruction</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const active = activeBeat !== undefined && Math.abs(activeBeat - r.e.beat) < 1e-6;
            return (
              <tr key={r.e.id} className={active ? 'active' : ''} aria-current={active ? 'step' : undefined}>
                <th scope="row">
                  {onSelect ? (
                    <button className="count-btn" onClick={() => onSelect(r.e.beat)} aria-label={`Show ${roleName(role).toLowerCase()} count ${r.count === '&' ? 'and' : r.count} on the floor`}>
                      {r.count}
                    </button>
                  ) : (
                    <span className="count-btn">{r.count}</span>
                  )}
                </th>
                <td>
                  <span className={`foot-tag foot-${r.e.foot}`}>{r.moving}</span>
                </td>
                <td>{r.supporting}</td>
                <td>{r.direction}</td>
                {!compact && <td>{r.placement}</td>}
                <td>{r.weight}</td>
                <td>{r.facing}</td>
                <td>{r.rotation}</td>
                {!compact && <td>{r.connection}</td>}
                <td className="instr">{r.instruction}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
