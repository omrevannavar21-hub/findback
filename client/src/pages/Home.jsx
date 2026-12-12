import { ArrowRight, Building2, FilePlus2, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getIncomingClaims } from '../api/claims.js';
import { getMyItems, listItems } from '../api/items.js';
import { getDemoMatch, getMyMatches } from '../api/matches.js';
import { getPublicStats } from '../api/meta.js';
import { ItemList } from '../components/items/ItemList.jsx';
import { MatchBreakdown } from '../components/items/MatchBreakdown.jsx';
import { HeroBlueprintScene } from '../components/layout/HeroBlueprintScene.jsx';
import { PageHero } from '../components/layout/PageHero.jsx';
import { ItemRowSkeleton } from '../components/skeletons/ItemRowSkeleton.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { RefCode } from '../components/ui/RefCode.jsx';
import { StatusLabel } from '../components/ui/StatusLabel.jsx';
import { useMeta } from '../context/MetaContext.jsx';
import { useAuth } from '../context/useAuth.js';
import { useAsync } from '../hooks/useAsync.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { formatDate } from '../utils/format.js';
import styles from './Home.module.css';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const STATIC_EXAMPLE_MATCH = {
  score: 88,
  breakdown: { category: 30, text: 20, location: 15, date: 13, attributes: 10 },
  sharedWords: ['blue', 'milton', 'bottle', 'reading'],
  lostItem: {
    _id: '',
    refCode: 'EXAMPLE-1',
    title: 'Blue Milton steel water bottle',
    description: '1L insulated bottle with slight dent near the base.',
    zone: 'library',
    floor: '3',
    date: '2026-04-01T10:00:00.000Z',
  },
  foundItem: {
    _id: '',
    refCode: 'EXAMPLE-2',
    title: 'Blue Milton flask near reading desk',
    description: 'Insulated blue bottle found near 3rd floor reading area.',
    zone: 'library',
    floor: '3',
    date: '2026-04-01T14:00:00.000Z',
  },
};

function formatMonthYear(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function Home() {
  useDocumentTitle('Find it, return it · Atria lost and found');
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { desk, formatLocation } = useMeta();
  const { user } = useAuth();
  const userId = user?._id || null;

  const recentFound = useAsync(() => listItems({ type: 'found', limit: 6, sort: 'newest' }), []);
  const demoMatchState = useAsync(getDemoMatch, []);
  const publicStats = useAsync(getPublicStats, []);
  const myActivityState = useAsync(
    () =>
      userId
        ? Promise.all([getMyItems(), getMyMatches(), getIncomingClaims()]).then(
            ([itemsRes, matchesRes, claimsRes]) => ({
              items: itemsRes?.items || [],
              matches: matchesRes?.matches || [],
              claims: claimsRes?.claims || [],
            })
          )
        : Promise.resolve({ items: [], matches: [], claims: [] }),
    [userId]
  );

  function handleSearch(e) {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/browse?q=${encodeURIComponent(q)}` : '/browse');
  }

  const demoMatch = demoMatchState.data?.match || null;
  const activeMatch = demoMatch || STATIC_EXAMPLE_MATCH;
  const isLiveExample = Boolean(demoMatch);
  const stats = publicStats.data || null;

  const openReportsCount = (myActivityState.data?.items || []).filter((item) =>
    ['open', 'matched', 'claim-pending'].includes(item.status)
  ).length;
  const newMatchesCount = (myActivityState.data?.matches || []).length;
  const waitingClaimsCount = (myActivityState.data?.claims || []).filter(
    (claim) => claim.status === 'pending'
  ).length;

  return (
    <div className={styles.page}>
      <PageHero
        eyebrow={
          <span className={styles.eyebrowChip}>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            Atria campus lost &amp; found
          </span>
        }
        title="Misplaced it? Let's get it back."
        subtitle="One shared board for everything dropped, forgotten or handed in around campus. Search the finds, or post what you're missing and we'll flag likely matches."
        size="lg"
        aside={<HeroBlueprintScene />}
      >
        <form
          role="search"
          aria-label="Search reports"
          onSubmit={handleSearch}
          className={styles.heroSearch}
        >
          <label htmlFor="home-search" className="sr-only">
            Search lost and found reports
          </label>
          <div className={styles.searchWrap}>
            <Search size={20} strokeWidth={1.75} className={styles.searchIcon} aria-hidden="true" />
            <input
              id="home-search"
              type="search"
              placeholder="Try “umbrella”, “ID card” or “library”"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <Button type="submit" variant="primary" className={styles.searchBtn}>
            Search the board
          </Button>
        </form>

        <div className={styles.heroActions}>
          <span className={styles.quickLabel}>Or jump straight in:</span>
          <Link to="/report/lost" className={styles.quickLink}>
            I lost something
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </Link>
          <Link to="/report/found" className={styles.quickLink}>
            I found something
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      <div className={styles.container}>
        {user && (
          <section aria-labelledby="your-activity-heading" className={styles.activityStrip}>
            <div className={styles.activityIntro}>
              <h2 id="your-activity-heading" className={styles.activityHeading}>
                Welcome back
              </h2>
              <Link to="/me" className={styles.seeAll}>
                Go to my dashboard
              </Link>
            </div>
            <div className={styles.activityLinks}>
              <Link to="/me?tab=reports" className={styles.activityStatLink}>
                <span className={styles.activityNum}>
                  {myActivityState.loading ? '...' : openReportsCount}
                </span>
                <span className={styles.activityLabel}>Active posts</span>
              </Link>
              <Link to="/me?tab=matches" className={styles.activityStatLink}>
                <span className={styles.activityNum}>
                  {myActivityState.loading ? '...' : newMatchesCount}
                </span>
                <span className={styles.activityLabel}>Possible matches</span>
              </Link>
              <Link to="/me?tab=claims-incoming" className={styles.activityStatLink}>
                <span className={styles.activityNum}>
                  {myActivityState.loading ? '...' : waitingClaimsCount}
                </span>
                <span className={styles.activityLabel}>Requests to review</span>
              </Link>
            </div>
          </section>
        )}

        <section aria-labelledby="steps-heading" className={styles.stepsSection}>
          <div className={styles.stepsHead}>
            <span className={styles.kicker}>How it works</span>
            <h2 id="steps-heading" className={styles.bigTitle}>
              Three steps. No notice boards, no group-chat spam.
            </h2>
          </div>
          <ol className={styles.stepsGrid}>
            <li className={styles.stepCard}>
              <span className={styles.stepIcon} aria-hidden="true">
                <FilePlus2 size={22} strokeWidth={1.75} />
              </span>
              <span className={styles.stepNum}>01</span>
              <h3 className={styles.stepTitle}>Post it</h3>
              <p className={styles.stepText}>
                Describe what went missing or what you picked up, and pin where on campus it
                happened.
              </p>
            </li>
            <li className={styles.stepCard}>
              <span className={styles.stepIcon} aria-hidden="true">
                <Sparkles size={22} strokeWidth={1.75} />
              </span>
              <span className={styles.stepNum}>02</span>
              <h3 className={styles.stepTitle}>We pair it up</h3>
              <p className={styles.stepText}>
                Our matcher compares category, wording, place and date, then pings both sides when
                it spots a likely pair.
              </p>
            </li>
            <li className={styles.stepCard}>
              <span className={styles.stepIcon} aria-hidden="true">
                <ShieldCheck size={22} strokeWidth={1.75} />
              </span>
              <span className={styles.stepNum}>03</span>
              <h3 className={styles.stepTitle}>Prove it &amp; pick it up</h3>
              <p className={styles.stepText}>
                Send a claim, meet the finder or visit the Security office in the Admin block for
                IDs, wallets, phones, keys and laptops. Carry your college ID.
              </p>
            </li>
          </ol>
        </section>

        <div className={styles.bento}>
          <section aria-labelledby="recent-heading" className={`${styles.card} ${styles.bentoMain}`}>
            <div className={styles.sectionHead}>
              <div>
                <span className={styles.kicker}>Fresh on the board</span>
                <h2 id="recent-heading" className={styles.sectionTitle}>
                  Just handed in
                </h2>
              </div>
              <Link to="/browse?type=found" className={styles.seeAll}>
                View every find
                <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>

            {recentFound.loading ? (
              <ItemRowSkeleton count={4} />
            ) : recentFound.error ? (
              <ErrorState
                message="We couldn't load the latest finds right now."
                onRetry={recentFound.reload}
              />
            ) : (recentFound.data?.items || []).length === 0 ? (
              <EmptyState
                embedded
                message="Nothing has been handed in yet. Be the first."
                linkTo="/report/found"
                linkLabel="Log a found item"
              />
            ) : (
              <ItemList items={recentFound.data.items} />
            )}
          </section>

          <aside className={styles.bentoSide} aria-label="Security office and campus stats">
            {stats && stats.returnedTotal > 0 && (
              <section aria-label="Campus return count" className={styles.statsCard}>
                <span className={styles.statsNum}>{stats.returnedTotal}</span>
                <p className={styles.statsText}>
                  {stats.returnedTotal === 1 ? 'belonging' : 'belongings'} back with{' '}
                  {stats.returnedTotal === 1 ? 'its owner' : 'their owners'}
                  {stats.since ? <> since {formatMonthYear(stats.since)}</> : ''}
                  .
                </p>
              </section>
            )}

            <section aria-labelledby="desk-heading" className={styles.deskCard}>
              <span className={styles.deskIcon} aria-hidden="true">
                <Building2 size={20} strokeWidth={1.75} />
              </span>
              <h2 id="desk-heading" className={styles.deskTitle}>
                Picked up something valuable?
              </h2>
              <p className={styles.deskLine}>
                <strong>{desk?.name || 'Security desk, Admin building'}</strong>
                {desk?.hours ? ` (${desk.hours})` : ''}.
              </p>
              <p className={styles.deskText}>
                Take ID cards, wallets, phones, keys and laptops straight to the office. Staff log
                them and check college IDs before anything is released.
              </p>
            </section>

            <section aria-labelledby="lost-desk-heading" className={styles.deskCard}>
              <h2 id="lost-desk-heading" className={styles.deskTitle}>
                Missing an ID card or wallet?
              </h2>
              <p className={styles.deskLine}>
                <strong>{desk?.name || 'Security desk, Admin building'}</strong>
              </p>
              <p className={styles.deskText}>
                Valuables skip the board and go directly to the office, so look there first:{' '}
                {desk?.hours || 'Mon to Sat, 9:00 to 17:00'}.
              </p>
            </section>
          </aside>
        </div>

        <section aria-labelledby="matching-heading" className={`${styles.card} ${styles.matchCard}`}>
          <div className={styles.sectionHead}>
            <div>
              <span className={styles.kicker}>Under the hood</span>
              <h2 id="matching-heading" className={styles.sectionTitle}>
                Inside the matcher
              </h2>
            </div>
            <span className={styles.caption}>
              {isLiveExample ? 'A real pair from the board' : 'Sample pair'}
            </span>
          </div>

          <div className={styles.demoPair}>
            <article className={styles.demoCard}>
              <div className={styles.demoMeta}>
                <StatusLabel status="lost" />
                <RefCode code={activeMatch.lostItem.refCode} />
              </div>
              <h3 className={styles.demoItemTitle}>
                {isLiveExample ? (
                  <Link to={`/items/${activeMatch.lostItem._id}`}>
                    {activeMatch.lostItem.title}
                  </Link>
                ) : (
                  <span>{activeMatch.lostItem.title}</span>
                )}
              </h3>
              <p className={styles.demoDesc}>{activeMatch.lostItem.description}</p>
              <p className={styles.demoLoc}>
                {formatLocation(activeMatch.lostItem)} · {formatDate(activeMatch.lostItem.date)}
              </p>
            </article>

            <span className={styles.demoLink} aria-hidden="true">
              <Sparkles size={18} strokeWidth={1.75} />
            </span>

            <article className={styles.demoCard}>
              <div className={styles.demoMeta}>
                <StatusLabel status="found" />
                <RefCode code={activeMatch.foundItem.refCode} />
              </div>
              <h3 className={styles.demoItemTitle}>
                {isLiveExample ? (
                  <Link to={`/items/${activeMatch.foundItem._id}`}>
                    {activeMatch.foundItem.title}
                  </Link>
                ) : (
                  <span>{activeMatch.foundItem.title}</span>
                )}
              </h3>
              <p className={styles.demoDesc}>{activeMatch.foundItem.description}</p>
              <p className={styles.demoLoc}>
                {formatLocation(activeMatch.foundItem)} · {formatDate(activeMatch.foundItem.date)}
              </p>
            </article>
          </div>

          <MatchBreakdown match={activeMatch} heading="Why these two line up" />
        </section>
      </div>
    </div>
  );
}
