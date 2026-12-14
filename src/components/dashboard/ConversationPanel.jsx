import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, MessageSquare, Send } from 'lucide-react';
import { sendRequestMessage, subscribeToRequestMessages } from '../../services/messageService';
import './ConversationPanel.css';

function formatTimestamp(ts) {
  if (!ts) return 'Sending...';
  const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ConversationPanel({
  requestItem,
  currentUserId,
  currentUserName,
  counterpartName = '',
}) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!requestItem?.id) return undefined;
    setLoading(true);
    setError('');

    const unsubscribe = subscribeToRequestMessages(
      requestItem.id,
      (items) => {
        setMessages(items);
        setLoading(false);
      },
      (err) => {
        setError(err.message || 'Unable to load conversation messages.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [requestItem?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  if (!requestItem) {
    return (
      <div className="chat-empty">
        <MessageSquare size={28} />
        <p>Select a session request to view and send messages.</p>
      </div>
    );
  }

  const handleSend = async (event) => {
    event.preventDefault();
    if (sending || !text.trim()) return;
    setSending(true);
    setError('');

    try {
      await sendRequestMessage(requestItem.id, {
        senderUid: currentUserId,
        senderName: currentUserName,
        text,
      });
      setText('');
    } catch (err) {
      setError(err.message || 'Could not send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="chat-panel">
      <div className="chat-panel__header">
        <div>
          <strong>{requestItem.listingTitle}</strong>
          <span>
            {requestItem.requestedDate} at {requestItem.requestedTime} • Status: {requestItem.status}
          </span>
        </div>
      </div>

      {error && (
        <div className="auth-alert auth-alert--error" role="alert">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="chat-panel__messages">
        {loading ? (
          <div className="chat-panel__center">
            <Loader2 size={20} className="spin" />
            <span>Loading messages...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="chat-panel__center">
            <p>No messages yet. Say hello to coordinate your session!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderUid === currentUserId;
            const senderDisplay = isMine
              ? 'You'
              : counterpartName || msg.senderName || 'SkillBridge Member';
            return (
              <div key={msg.id} className={`chat-bubble ${isMine ? 'chat-bubble--mine' : ''}`}>
                <div className="chat-bubble__meta">
                  <strong>{senderDisplay}</strong>
                  <span>{formatTimestamp(msg.createdAt)}</span>
                </div>
                <p>{msg.text}</p>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form className="chat-panel__form" onSubmit={handleSend}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a message..."
          maxLength={1000}
          aria-label="Message text"
        />
        <button type="submit" className="btn btn--primary" disabled={sending || !text.trim()}>
          <Send size={15} />
          <span>{sending ? 'Sending...' : 'Send'}</span>
        </button>
      </form>
    </div>
  );
}

