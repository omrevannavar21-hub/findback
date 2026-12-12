import { ArrowUpRight, PackageSearch } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMeta } from '../../context/MetaContext.jsx';
import styles from './Footer.module.css';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const { desk } = useMeta();
  const year = CURRENT_YEAR;
  const contactEmail = desk?.contactEmail || 'security@campus.edu';

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.ctaStrip}>
          <div className={styles.ctaCopy}>
            <p className={styles.ctaTitle}>Spotted something that isn't yours?</p>
            <p className={styles.ctaText}>
              Log it in under a minute. We'll quietly line it up with anyone searching for it.
            </p>
          </div>
          <div className={styles.ctaActions}>
            <Link to="/report/found" className={styles.ctaPrimary}>
              Log a found item
              <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
            </Link>
            <Link to="/report/lost" className={styles.ctaSecondary}>
              I lost something
            </Link>
          </div>
        </div>

        <div className={styles.columns}>
          <div className={styles.brandCol}>
            <div className={styles.brand}>
              <span className={styles.logoMark}>
                <PackageSearch size={16} strokeWidth={2} aria-hidden="true" />
              </span>
              <span className={styles.wordmark}>FindBack</span>
            </div>
            <p className={styles.blurb}>
              The shared lost-and-found board for Atria. Smart matching, private details and
              ID-checked handovers.
            </p>
          </div>

          <div className={styles.col}>
            <h2 className={styles.heading}>Explore</h2>
            <nav aria-label="Footer navigation" className={styles.linkList}>
              <Link to="/browse" className={styles.link}>
                The board
              </Link>
              <Link to="/report/lost" className={styles.link}>
                Report a loss
              </Link>
              <Link to="/report/found" className={styles.link}>
                Hand in a find
              </Link>
            </nav>
          </div>

          <div className={styles.col}>
            <h2 className={styles.heading}>Fine print</h2>
            <div className={styles.linkList}>
              <Link to="/terms" className={styles.link}>
                Terms of use
              </Link>
              <Link to="/privacy" className={styles.link}>
                Privacy notice
              </Link>
            </div>
          </div>

          <div className={styles.col}>
            <h2 className={styles.heading}>Help desk</h2>
            <div className={styles.deskInfo}>
              <p className={styles.deskLine}>Security office, Admin block</p>
              <p className={styles.deskLine}>Mon to Sat · 9 am to 5 pm</p>
              <a href={`mailto:${contactEmail}`} className={styles.link}>
                {contactEmail}
              </a>
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>© {year} FindBack · Built for the Atria community</span>
          <span className={styles.year}>Made with care on campus</span>
        </div>
      </div>
    </footer>
  );
}
