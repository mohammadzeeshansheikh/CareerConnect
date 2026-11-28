import { useEffect, useMemo, useState } from 'react';
import EmptyState from '../../components/common/EmptyState.jsx';
import Toast from '../../components/common/Toast.jsx';
import SkeletonLoader from '../../components/loaders/SkeletonLoader.jsx';
import ConfirmDialog from '../../components/modals/ConfirmDialog.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { portalService } from '../../services/portalService.js';

const CATEGORY_TABS = [
  { id: 'all', label: 'All' },
  { id: 'application', label: 'Applications' },
  { id: 'job', label: 'Job Alerts' },
  { id: 'account', label: 'Account' },
];

const ICON_BY_TYPE = {
  application: 'bi-file-earmark-check',
  job: 'bi-briefcase',
  account: 'bi-person-check',
};

function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', variant: 'success' });

  useEffect(() => {
    if (!user?.id) return undefined;
    let active = true;

    portalService
      .getNotifications(user.id)
      .then((list) => {
        if (!active) return;
        setNotifications(list);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load notifications.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications]
  );

  const filteredNotifications = useMemo(() => {
    const sorted = [...notifications].sort((a, b) =>
      (b.createdAt || '').localeCompare(a.createdAt || '')
    );
    if (activeCategory === 'all') return sorted;
    return sorted.filter((item) => item.type === activeCategory);
  }, [notifications, activeCategory]);

  const handleMarkAsRead = async (notification) => {
    if (notification.read) return;
    try {
      const updated = await portalService.patchNotification(notification.id, { read: true });
      setNotifications((prev) =>
        prev.map((item) => (item.id === notification.id ? { ...item, ...updated } : item))
      );
      window.dispatchEvent(new CustomEvent('careerconnect:notifications-updated'));
      setToast({
        show: true,
        message: 'Notification marked as read.',
        variant: 'success',
      });
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Failed to update notification.',
        variant: 'danger',
      });
    }
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter((item) => !item.read);
    if (unread.length === 0) return;
    setIsProcessing(true);
    try {
      await Promise.all(
        unread.map((item) => portalService.patchNotification(item.id, { read: true }))
      );
      setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
      window.dispatchEvent(new CustomEvent('careerconnect:notifications-updated'));
      setToast({
        show: true,
        message: 'All notifications marked as read.',
        variant: 'success',
      });
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Unable to mark all notifications as read.',
        variant: 'danger',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsProcessing(true);
    try {
      await portalService.removeNotification(deleteTarget.id);
      setNotifications((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      window.dispatchEvent(new CustomEvent('careerconnect:notifications-updated'));
      setToast({
        show: true,
        message: 'Notification deleted.',
        variant: 'info',
      });
      setDeleteTarget(null);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Could not delete notification.',
        variant: 'danger',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container-fluid px-0">
      <div className="cc-card p-4 mb-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <h1 className="h3 fw-bold mb-0">Notifications</h1>
              {unreadCount > 0 && (
                <span className="badge rounded-pill cc-badge-soft-primary">
                  {unreadCount} Unread
                </span>
              )}
            </div>
            <p className="cc-text-muted mb-0">
              Stay updated on interview schedules, matching job alerts, and profile activity.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            disabled={unreadCount === 0 || isProcessing}
            onClick={handleMarkAllRead}
          >
            <i className="bi bi-check2-all me-1"></i>
            Mark All Read
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger mb-4">{error}</div>}

      <div className="d-flex flex-wrap gap-2 mb-4">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveCategory(tab.id)}
            className={`btn btn-sm ${
              activeCategory === tab.id ? 'btn-primary' : 'btn-outline-secondary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <SkeletonLoader count={3} colClass="col-12" />
      ) : filteredNotifications.length === 0 ? (
        <EmptyState
          icon="bi-bell-slash"
          title="No notifications"
          description="You are all caught up! Alerts about applications and new roles will appear here."
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {filteredNotifications.map((item) => (
            <div
              key={item.id}
              className="cc-card p-3 p-md-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
              style={{
                borderLeft: item.read ? undefined : '4px solid var(--cc-primary)',
              }}
            >
              <div className="d-flex align-items-start gap-3">
                <div
                  className={`cc-icon-box flex-shrink-0 ${
                    item.read ? 'cc-badge-soft-accent' : 'cc-badge-soft-primary'
                  }`}
                >
                  <i className={`bi ${ICON_BY_TYPE[item.type] || 'bi-bell'}`}></i>
                </div>
                <div>
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                    <h2 className="h6 fw-bold mb-0">{item.title}</h2>
                    {!item.read && (
                      <span className="badge rounded-pill cc-badge-soft-primary">Unread</span>
                    )}
                    <span className="small cc-text-muted">{item.createdAt}</span>
                  </div>
                  <p className="small cc-text-muted mb-0">{item.message}</p>
                </div>
              </div>

              <div className="d-flex align-items-center gap-2 flex-shrink-0">
                {!item.read && (
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => handleMarkAsRead(item)}
                  >
                    Mark as Read
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  aria-label={`Delete notification ${item.title}`}
                  onClick={() => setDeleteTarget(item)}
                >
                  <i className="bi bi-trash"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        show={Boolean(deleteTarget)}
        title="Delete Notification"
        message={`Delete "${deleteTarget?.title}" permanently?`}
        confirmLabel="Delete"
        confirmVariant="danger"
        isProcessing={isProcessing}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast
        show={toast.show}
        message={toast.message}
        variant={toast.variant}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
      />
    </div>
  );
}

export default NotificationsPage;
