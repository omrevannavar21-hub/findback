import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  addClaimMessage,
  completeClaim,
  decideClaim,
  getClaim,
  withdrawClaim,
} from '../api/claims.js';
import { ClaimStatusTimeline } from '../components/claims/ClaimStatusTimeline.jsx';
import { ClaimThread } from '../components/claims/ClaimThread.jsx';
import { PageHero } from '../components/layout/PageHero.jsx';
import { ClaimSkeleton } from '../components/skeletons/ClaimSkeleton.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { StatusLabel } from '../components/ui/StatusLabel.jsx';
import { TextArea } from '../components/ui/TextArea.jsx';
import { TextField } from '../components/ui/TextField.jsx';
import { useAuth } from '../context/useAuth.js';
import { useMeta } from '../context/MetaContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import styles from './ClaimDetail.module.css';

export function ClaimDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { desk } = useMeta();

  const { data, setData, error, loading, reload } = useAsync(() => getClaim(id), [id]);
  const claim = data?.claim || null;
  const isNotFound = !loading && (error?.status === 400 || error?.status === 404 || (!error && !claim));

  useDocumentTitle(
    isNotFound
      ? 'Post missing'
      : claim?.item
        ? `Claim for ${claim.item.refCode}`
        : 'Claim'
  );

  const [note, setNote] = useState('');
  const [busyAction, setBusyAction] = useState('');
  const [actionError, setActionError] = useState('');
  const [completeConfirmOpen, setCompleteConfirmOpen] = useState(false);
  const [completeCode, setCompleteCode] = useState('');
  const [completeCodeError, setCompleteCodeError] = useState('');

  const claimStatus = claim?.status;

  // Poll every 15 seconds while claim is pending or approved
  useEffect(() => {
    if (!claimStatus || !['pending', 'approved'].includes(claimStatus)) return undefined;
    const timer = setInterval(async () => {
      try {
        const fresh = await getClaim(id);
        setData(fresh);
      } catch {
        // Ignore background poll error
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [claimStatus, id, setData]);

  if (loading) {
    return (
      <div className={styles.page}>
        <PageHero title="Claim" subtitle="One moment..." size="sm" />
        <div className={styles.container}>
          <div className={styles.card}>
            <ClaimSkeleton />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    if (error.status === 400 || error.status === 404) {
      return (
        <div className={styles.page}>
          <PageHero title="Post missing" size="sm" />
          <div className={styles.container}>
            <EmptyState
              message="This post was removed or never existed."
              linkTo="/browse"
              linkLabel="Back to the board"
            />
          </div>
        </div>
      );
    }
    return (
      <div className={styles.page}>
        <PageHero title="Claim" size="sm" />
        <div className={styles.container}>
          <ErrorState
            message={error.message || 'This claim would not load.'}
            onRetry={reload}
          />
        </div>
      </div>
    );
  }

  if (!claim) {
    return (
      <div className={styles.page}>
        <PageHero title="Post missing" size="sm" />
        <div className={styles.container}>
          <EmptyState
            message="This post was removed or never existed."
            linkTo="/browse"
            linkLabel="Back to the board"
          />
        </div>
      </div>
    );
  }

  const item = claim.item;
  const userId = user?._id;
  const isAdmin = user?.role === 'admin';
  const isClaimant = Boolean(userId && claim.claimant?._id === userId);
  const isFinder = Boolean(userId && item?.reporter?._id === userId);
  const adminOnly = Boolean(item?.isSensitive || item?.heldAt === 'at-desk');

  const canDecide =
    claim.status === 'pending' && (isAdmin || (!adminOnly && isFinder));
  const showAdminNoticeForFinder =
    ['pending', 'approved'].includes(claim.status) && adminOnly && isFinder && !isAdmin;
  const canComplete = claim.status === 'approved' && (isAdmin || (!adminOnly && isFinder));
  const needsHandoverCode = Boolean(!isAdmin && !adminOnly && claim.handoverRequired !== false);
  const canWithdraw = ['pending', 'approved'].includes(claim.status) && isClaimant;
  const canReply = ['pending', 'approved'].includes(claim.status);

  async function handleDecision(decision) {
    if (decision === 'reject' && !note.trim()) {
      setActionError('Add a short reason so the claimant knows why.');
      return;
    }
    setBusyAction(decision);
    setActionError('');
    try {
      await decideClaim(claim._id, { decision, note });
      await reload();
      setNote('');
    } catch (err) {
      setActionError(err.message || 'Your decision was not saved.');
    } finally {
      setBusyAction('');
    }
  }

  async function handleComplete() {
    if (needsHandoverCode && !/^\d{4}$/.test(completeCode.trim())) {
      setCompleteCodeError('Type the 4-digit code from the claimant’s screen.');
      return;
    }
    setBusyAction('complete');
    setActionError('');
    setCompleteCodeError('');
    try {
      await completeClaim(claim._id, needsHandoverCode ? completeCode.trim() : undefined);
      setCompleteConfirmOpen(false);
      setCompleteCode('');
      await reload();
    } catch (err) {
      if (needsHandoverCode && (err?.status === 400 || err?.status === 429)) {
        setCompleteCodeError(err?.fields?.code || err.message || "That code doesn't match");
      } else {
        setActionError(err.message || 'The handover could not be completed.');
        setCompleteConfirmOpen(false);
      }
    } finally {
      setBusyAction('');
    }
  }

  async function handleWithdraw() {
    setBusyAction('withdraw');
    setActionError('');
    try {
      await withdrawClaim(claim._id);
      await reload();
    } catch (err) {
      setActionError(err.message || 'We could not cancel this claim.');
    } finally {
      setBusyAction('');
    }
  }

  async function handleSendMessage(body) {
    const res = await addClaimMessage(claim._id, body);
    setData((prev) =>
      prev ? { ...prev, claim: { ...prev.claim, messages: res.messages } } : prev
    );
  }

  return (
    <div className={styles.page}>
      <PageHero
        eyebrow={
          <div className={styles.heroMetaRow}>
            <Link to="/me" className={styles.heroBack}>
              My dashboard
            </Link>
            {item && (
              <Link to={`/items/${item._id}`} className={styles.heroBack}>
                {item.refCode}
              </Link>
            )}
            <StatusLabel status={claim.status} />
          </div>
        }
        title={`Claim on ${item?.title || 'a found item'}`}
        subtitle={`Requested by ${claim.claimant?.name || 'a user'}${
          item?.reporter?.name ? ` · Finder: ${item.reporter.name}` : ''
        }`}
        size="sm"
      />

      <div className={styles.container}>
        <section aria-labelledby="timeline-heading" className={styles.card}>
          <h2 id="timeline-heading" className={styles.sectionHeading}>
            Timeline
          </h2>
          <ClaimStatusTimeline claim={claim} />
        </section>

        <section aria-labelledby="answers-heading" className={styles.card}>
          <h2 id="answers-heading" className={styles.sectionHeading}>
            What the claimant told us
          </h2>

          <div className={styles.compareGrid}>
            <div className={styles.panel}>
              <dl className={styles.dl}>
                <div className={styles.dlRow}>
                  <dt>Proof given</dt>
                  <dd>{claim.answers?.identifyingDetails}</dd>
                </div>
                <div className={styles.dlRow}>
                  <dt>Lost around</dt>
                  <dd>{claim.answers?.whereLost}</dd>
                </div>
                <div className={styles.dlRow}>
                  <dt>Lost when</dt>
                  <dd>{claim.answers?.whenLost}</dd>
                </div>
                {claim.lostItem && (
                  <div className={styles.dlRow}>
                    <dt>Connected lost post</dt>
                    <dd>
                      <Link to={`/items/${claim.lostItem._id}`}>
                        {claim.lostItem.refCode} - {claim.lostItem.title}
                      </Link>
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {item?.hiddenDetail && (isFinder || isAdmin) && (
              <div className={styles.panel}>
                <h3 className={styles.panelTitle}>Finder’s private note</h3>
                <p className={styles.hiddenDetail}>{item.hiddenDetail}</p>
              </div>
            )}
          </div>
        </section>

        {(canDecide ||
          showAdminNoticeForFinder ||
          canComplete ||
          canWithdraw ||
          (isClaimant && claim.status === 'approved' && claim.handoverCode)) && (
          <section aria-labelledby="actions-heading" className={styles.card}>
            <h2 id="actions-heading" className={styles.sectionHeading}>
              Next steps
            </h2>

            {isClaimant && claim.status === 'approved' && claim.handoverCode && (
              <div className={styles.handoverCodeBox}>
                <p className={styles.handoverCodeText}>
                  Your pickup code is{' '}
                  <strong className={styles.handoverCodeDigits}>{claim.handoverCode}</strong>. Read
                  it out to the finder when you meet to collect the item.
                </p>
              </div>
            )}

            {actionError && (
              <div role="alert" className={styles.errorText}>
                {actionError}
              </div>
            )}

            {showAdminNoticeForFinder && (
              <p className={styles.notice}>
                {claim.status === 'approved'
                  ? `Valuables and office-held items are handed over by the Security office (${desk?.name || 'Admin building'}) only.`
                  : `Security staff will review this claim, since the item is valuable or kept at ${desk?.name || 'the security desk'}.`}
              </p>
            )}

            {canDecide && (
              <div className={styles.decisionBlock}>
                <TextArea
                  label="Note to the claimant"
                  rows={2}
                  maxLength={500}
                  placeholder="Optional: pickup instructions, or why you are declining"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <div className={styles.btnRow}>
                  <Button
                    variant="primary"
                    disabled={Boolean(busyAction)}
                    onClick={() => handleDecision('approve')}
                  >
                    {busyAction === 'approve' ? 'Approving...' : 'Yes, approve'}
                  </Button>
                  <Button
                    variant="danger"
                    disabled={Boolean(busyAction)}
                    onClick={() => handleDecision('reject')}
                  >
                    {busyAction === 'reject' ? 'Declining...' : 'Decline'}
                  </Button>
                </div>
              </div>
            )}

            {canComplete && (
              <div className={styles.btnRow}>
                <Button
                  variant="primary"
                  disabled={Boolean(busyAction)}
                  onClick={() => {
                    setCompleteCode('');
                    setCompleteCodeError('');
                    setCompleteConfirmOpen(true);
                  }}
                >
                  {busyAction === 'complete' ? 'Saving...' : 'Confirm handover'}
                </Button>
              </div>
            )}

            {canWithdraw && (
              <div className={styles.btnRow}>
                <Button
                  variant="ghost"
                  disabled={Boolean(busyAction)}
                  onClick={handleWithdraw}
                >
                  {busyAction === 'withdraw' ? 'Cancelling...' : 'Cancel my claim'}
                </Button>
              </div>
            )}
          </section>
        )}

        <div className={styles.card}>
          <ClaimThread
            messages={claim.messages || []}
            canReply={canReply}
            onSendMessage={handleSendMessage}
          />
        </div>
      </div>

      <ConfirmDialog
        open={completeConfirmOpen}
        title="Confirm the handover?"
        message={`Confirm that ${item?.title || 'this item'} is back with ${claim.claimant?.name || 'the claimant'}? The claim closes for good once you do.`}
        confirmLabel="Yes, it is returned"
        confirmVariant="primary"
        busy={busyAction === 'complete'}
        onConfirm={handleComplete}
        onCancel={() => {
          if (!busyAction) {
            setCompleteConfirmOpen(false);
            setCompleteCode('');
            setCompleteCodeError('');
          }
        }}
      >
        {needsHandoverCode && (
          <TextField
            label="Pickup code (4 digits)"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={4}
            required
            hideRequiredLabel
            placeholder="e.g. 4821"
            helper="The claimant can see this code on their claim page."
            value={completeCode}
            onChange={(e) => {
              setCompleteCode(e.target.value.replace(/\D/g, '').slice(0, 4));
              if (completeCodeError) setCompleteCodeError('');
            }}
            error={completeCodeError}
          />
        )}
      </ConfirmDialog>
    </div>
  );
}
