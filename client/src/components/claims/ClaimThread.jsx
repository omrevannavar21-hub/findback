import { useState } from 'react';
import { formatDateTime } from '../../utils/format.js';
import { Button } from '../ui/Button.jsx';
import { TextArea } from '../ui/TextArea.jsx';
import styles from './ClaimThread.module.css';

export function ClaimThread({ messages = [], canReply = false, onSendMessage }) {
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!body.trim()) {
      setError('Type something first.');
      return;
    }

    setSending(true);
    setError('');
    try {
      await onSendMessage(body.trim());
      setBody('');
    } catch (err) {
      setError(err.message || 'Message not sent. Try again.');
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-labelledby="thread-heading" className={styles.section}>
      <h2 id="thread-heading" className={styles.heading}>
        Conversation
      </h2>

      {messages.length === 0 ? (
        <p className={styles.empty}>No messages yet. Say hello to arrange the pickup.</p>
      ) : (
        <div className={styles.list}>
          {messages.map((msg) => (
            <div key={msg._id} className={styles.message}>
              <div className={styles.meta}>
                <span className={styles.sender}>
                  {msg.sender?.name || 'User'}
                  {msg.sender?.role === 'admin' ? ' (Admin)' : ''}
                </span>
                <span className={styles.time}>{formatDateTime(msg.createdAt)}</span>
              </div>
              <p className={styles.body}>{msg.body}</p>
            </div>
          ))}
        </div>
      )}

      {canReply && (
        <form onSubmit={handleSubmit} className={styles.replyForm}>
          <TextArea
            label="Write a message"
            rows={3}
            maxLength={1000}
            placeholder="Ask a check question, or agree a time and place to meet."
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              if (error) setError('');
            }}
            error={error}
          />
          <div>
            <Button type="submit" size="sm" variant="secondary" disabled={sending}>
              {sending ? 'Sending...' : 'Send'}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
