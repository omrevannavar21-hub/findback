import { CheckCircle2, Compass, GraduationCap, Shield } from 'lucide-react';
import { PageHero } from '../components/layout/PageHero.jsx';
import styles from './Auth.module.css';

const CAMPUS_FACTS = [
  { icon: Compass, title: 'Auto-matching', text: 'Every post is compared against the whole board for you.' },
  { icon: Shield, title: 'Valuables stay safe', text: 'IDs, phones and wallets are held at the Security office.' },
  { icon: GraduationCap, title: 'Free for Atria', text: 'Open to every student and staff member, at no cost.' },
];

export function AuthLayout({ heroTitle, heroSubtitle, formHeading, children }) {
  return (
    <div className={styles.page}>
      <PageHero title={heroTitle} subtitle={heroSubtitle} size="sm" />

      <div className={styles.container}>
        <div className={styles.splitCard}>
          <section aria-label={formHeading} className={styles.formCard}>
            <h2 className={styles.formHeading}>{formHeading}</h2>
            {children}
          </section>

          <aside aria-label="About FindBack" className={styles.mapPanel}>
            <div className={styles.mapPanelContent}>
              <span className={styles.panelBadge}>
                <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />
                Why students use FindBack
              </span>

              <p className={styles.promise}>
                Chances are, someone already picked it up.
              </p>

              <ul className={styles.factList}>
                {CAMPUS_FACTS.map(({ icon: FactIcon, title, text }) => (
                  <li key={title} className={styles.factItem}>
                    <span className={styles.factIconWrap} aria-hidden="true">
                      <FactIcon size={18} strokeWidth={1.75} className={styles.factIcon} />
                    </span>
                    <span className={styles.factCopy}>
                      <strong className={styles.factTitle}>{title}</strong>
                      <span>{text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
