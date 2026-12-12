import { ArrowRight, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMeta } from '../../context/MetaContext.jsx';
import { formatRelativeDays } from '../../utils/format.js';
import { RefCode } from '../ui/RefCode.jsx';
import { StatusLabel } from '../ui/StatusLabel.jsx';
import { CategoryIcon, getCategoryTint } from './categoryVisuals.jsx';
import styles from './ItemCard.module.css';

export function ItemCard({ item }) {
  const { formatLocation } = useMeta();
  const sensitive = Boolean(item.isSensitive || item.imagesHidden || item.detailsHidden);
  const hidePhoto = Boolean(item.imagesHidden);
  const photo = !hidePhoto ? item.images?.[0] : null;
  const tint = getCategoryTint(item.category, sensitive);
  const locationText = formatLocation(item);
  const metaText = `${locationText} · ${formatRelativeDays(item.date)}`;

  return (
    <Link to={`/items/${item._id}`} className={styles.card}>
      <div
        className={`${styles.media} ${photo ? styles.mediaPhoto : ''} ${
          !photo ? styles[`tint_${tint}`] : ''
        }`}
      >
        {photo ? (
          <img
            src={photo.path}
            alt=""
            width={300}
            height={300}
            loading="lazy"
            className={styles.img}
          />
        ) : (
          <div className={styles.iconWrap}>
            <CategoryIcon category={item.category} size={30} />
          </div>
        )}

        {Boolean(item.imagesHidden) && (
          <span className={styles.lockBadge} title="Photo hidden to protect owner">
            <Lock size={11} strokeWidth={2.25} aria-hidden="true" />
            <span>Private</span>
          </span>
        )}
      </div>

      <div className={styles.body}>
        <div className={styles.labels}>
          <StatusLabel status={item.type} variant="solid" />
          <StatusLabel status={item.status} />
        </div>
        <h3 className={styles.title}>{item.title}</h3>
        <p className={styles.meta} title={metaText}>
          {metaText}
        </p>
        <div className={styles.footer}>
          <RefCode code={item.refCode} variant="inline" />
          <span className={styles.open}>
            Details
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
