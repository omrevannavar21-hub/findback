import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getItem, updateItem } from '../api/items.js';
import { ItemForm } from '../components/items/ItemForm.jsx';
import { PageHero } from '../components/layout/PageHero.jsx';
import { ItemDetailSkeleton } from '../components/skeletons/ItemDetailSkeleton.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { toDateInputValue } from '../utils/format.js';
import styles from './ReportItem.module.css';

export function EditItem() {
  const { id } = useParams();
  useDocumentTitle('Edit post');
  const navigate = useNavigate();

  const itemState = useAsync(() => getItem(id), [id]);
  const item = itemState.data?.item || null;

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  async function handleSave(payload) {
    setSubmitting(true);
    setServerError('');
    try {
      await updateItem(id, payload);
      navigate(`/items/${id}`);
    } catch (err) {
      setServerError(err.message || 'Your changes were not saved.');
      throw err;
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.page}>
      <PageHero
        title={item ? `Edit ${item.refCode}` : 'Edit post'}
        subtitle="Fix the details, place or date. The post type and photos cannot be changed."
        size="sm"
      />

      <div className={styles.container}>
        <div className={styles.shell}>
          {itemState.loading ? (
            <div className={styles.howBar}>
              <div style={{ padding: '24px' }}>
                <ItemDetailSkeleton />
              </div>
            </div>
          ) : itemState.error ? (
            <ErrorState
              message={itemState.error.message || 'This post would not load.'}
              onRetry={itemState.reload}
            />
          ) : !item ? (
            <EmptyState
              message="This post was removed or never existed."
              linkTo="/browse"
              linkLabel="Back to the board"
            />
          ) : !item.isOwner ? (
            <EmptyState
              message="Only the person who posted this can edit it."
              linkTo={`/items/${item._id}`}
              linkLabel="Back to the post"
            />
          ) : !['open', 'matched'].includes(item.status) ? (
            <EmptyState
              message="Posts can only be edited while they are Open or Matched."
              linkTo={`/items/${item._id}`}
              linkLabel="Back to the post"
            />
          ) : (
            <ItemForm
              key={item._id}
              type={item.type}
              mode="edit"
              existingImages={item.images || []}
              initialValues={{
                title: item.title || '',
                category: item.category || '',
                description: item.description || '',
                color: item.color || '',
                brand: item.brand || '',
                zone: item.zone || '',
                floor: item.floor || '',
                locationDetail: item.locationDetail || '',
                date: toDateInputValue(item.date),
                hiddenDetail: item.hiddenDetail || '',
                heldAt: item.heldAt || 'with-finder',
              }}
              onSubmit={handleSave}
              submitting={submitting}
              serverError={serverError}
            />
          )}
        </div>
      </div>
    </div>
  );
}
