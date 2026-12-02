import type { VerificationStatus } from '../engine/types';

const HELP: Record<VerificationStatus, string> = {
  Draft: 'Encoded from limited sources; needs cross-checking.',
  'Source-reviewed': 'Checked against at least one written source.',
  'Cross-referenced': 'Checked against two or more independent sources; one convention chosen where they disagree.',
  'Instructor-reviewed': 'Reviewed by a qualified human instructor.',
};

export function StatusBadge({ status }: { status: VerificationStatus }) {
  return (
    <span className={`status status-${status.toLowerCase().replace(/[^a-z]/g, '-')}`} title={HELP[status]}>
      <span className="sr-only">Verification status: </span>
      {status}
    </span>
  );
}
