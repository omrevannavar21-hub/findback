import { formatDateTime } from '../../utils/format.js';
import styles from './ClaimStatusTimeline.module.css';

export function ClaimStatusTimeline({ claim }) {
  if (!claim) return null;

  const entries = [
    {
      label: 'Claim sent',
      date: claim.createdAt,
      detail: claim.claimant?.name ? `by ${claim.claimant.name}` : '',
    },
  ];

  if (claim.status === 'approved' || claim.status === 'completed') {
    entries.push({
      label: 'Approved',
      date: claim.decidedAt || claim.updatedAt,
      detail: [claim.reviewedBy?.name ? `by ${claim.reviewedBy.name}` : '', claim.reviewNote || '']
        .filter(Boolean)
        .join(' · '),
    });
  }

  if (claim.status === 'rejected') {
    entries.push({
      label: 'Declined',
      date: claim.decidedAt || claim.updatedAt,
      detail: claim.reviewNote || '',
    });
  }

  if (claim.status === 'completed') {
    entries.push({
      label: 'Back with its owner',
      date: claim.updatedAt,
      detail: '',
    });
  }

  if (claim.status === 'withdrawn') {
    entries.push({
      label: 'Cancelled by claimant',
      date: claim.updatedAt,
      detail: '',
    });
  }

  return (
    <ol className={styles.list}>
      {entries.map((entry, idx) => (
        <li key={idx} className={styles.item}>
          <span className={styles.date}>{formatDateTime(entry.date)}</span>
          <span className={styles.label}>{entry.label}</span>
          {entry.detail && <span className={styles.detail}>{entry.detail}</span>}
        </li>
      ))}
    </ol>
  );
}
