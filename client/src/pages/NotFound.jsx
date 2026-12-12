import { Compass } from 'lucide-react';
import { PageHero } from '../components/layout/PageHero.jsx';
import { Button } from '../components/ui/Button.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import styles from './StaticPage.module.css';

export function NotFound() {
  useDocumentTitle('Nothing here');
  return (
    <div className={styles.page}>
      <PageHero
        title="This page wandered off"
        subtitle="Ironic, we know. The link may be old or mistyped."
        size="sm"
      />

      <div className={styles.container}>
        <div className={styles.notFoundCard}>
          <div className={styles.notFoundIcon} aria-hidden="true">
            <Compass size={24} strokeWidth={1.75} />
          </div>
          <h2 className={styles.notFoundTitle}>Let&apos;s get you somewhere useful</h2>
          <p className={styles.notFoundText}>
            Head back to the board to look through what has been posted, or start a new post.
          </p>
          <div className={styles.notFoundActions}>
            <Button to="/browse" variant="primary">
              Open the board
            </Button>
            <Button to="/" variant="secondary">
              Take me home
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
