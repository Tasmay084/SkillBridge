export function formatNotificationTime(createdAt) {
  if (!createdAt) return 'Just now';

  let dateObj = null;
  if (typeof createdAt.toDate === 'function') {
    dateObj = createdAt.toDate();
  } else if (typeof createdAt.seconds === 'number') {
    dateObj = new Date(createdAt.seconds * 1000);
  } else if (createdAt instanceof Date) {
    dateObj = createdAt;
  }

  if (!dateObj || Number.isNaN(dateObj.getTime())) return 'Just now';

  const diffSeconds = Math.floor((Date.now() - dateObj.getTime()) / 1000);
  if (diffSeconds < 60) return 'Just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;

  return dateObj.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getNotificationTypeLabel(type) {
  switch (type) {
    case 'session_request':
      return 'New Request';
    case 'session_accepted':
      return 'Accepted';
    case 'session_rejected':
      return 'Declined';
    case 'session_cancelled':
      return 'Cancelled';
    case 'reschedule_requested':
      return 'Reschedule';
    case 'reschedule_approved':
      return 'Rescheduled';
    case 'reschedule_rejected':
      return 'Reschedule Declined';
    case 'new_message':
      return 'Message';
    case 'review_submitted':
      return 'Review';
    default:
      return 'Update';
  }
}

