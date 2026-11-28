import { useEffect, useMemo, useState } from 'react';
import EmptyState from '../../components/common/EmptyState.jsx';
import Toast from '../../components/common/Toast.jsx';
import SkeletonLoader from '../../components/loaders/SkeletonLoader.jsx';
import ConfirmDialog from '../../components/modals/ConfirmDialog.jsx';
import Modal from '../../components/modals/Modal.jsx';
import { portalService } from '../../services/portalService.js';

function ManageMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [filterMode, setFilterMode] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMessage, setViewMessage] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', variant: 'success' });

  useEffect(() => {
    let active = true;
    portalService
      .getMessages()
      .then((list) => {
        if (!active) return;
        setMessages(list);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load contact messages.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const unreadCount = useMemo(
    () => messages.filter((msg) => !msg.read).length,
    [messages]
  );

  const filteredMessages = useMemo(() => {
    const sorted = [...messages].sort((a, b) =>
      (b.createdAt || '').localeCompare(a.createdAt || '')
    );
    if (filterMode === 'unread') return sorted.filter((msg) => !msg.read);
    if (filterMode === 'read') return sorted.filter((msg) => msg.read);
    return sorted;
  }, [messages, filterMode]);

  const handleToggleRead = async (msg) => {
    const nextRead = !msg.read;
    try {
      const updated = await portalService.patchMessage(msg.id, { read: nextRead });
      setMessages((prev) =>
        prev.map((item) => (item.id === msg.id ? { ...item, ...updated } : item))
      );
      if (viewMessage?.id === msg.id) {
        setViewMessage((prev) => (prev ? { ...prev, read: nextRead } : null));
      }
      setToast({
        show: true,
        message: nextRead ? 'Message marked as read.' : 'Message marked as unread.',
        variant: 'success',
      });
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Failed to update message state.',
        variant: 'danger',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsProcessing(true);
    try {
      await portalService.removeMessage(deleteTarget.id);
      setMessages((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      if (viewMessage?.id === deleteTarget.id) {
        setViewMessage(null);
      }
      setToast({
        show: true,
        message: 'Message deleted.',
        variant: 'info',
      });
      setDeleteTarget(null);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Failed to delete message.',
        variant: 'danger',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container-fluid px-0">
      <div className="cc-card p-4 mb-4">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <h1 className="h3 fw-bold mb-0">Contact Messages</h1>
              {unreadCount > 0 && (
                <span className="badge rounded-pill cc-badge-soft-danger">
                  {unreadCount} Unread
                </span>
              )}
            </div>
            <p className="cc-text-muted mb-0">
              Inspect inquiries submitted through the public Contact Us page.
            </p>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger mb-4">{error}</div>}

      <div className="d-flex flex-wrap gap-2 mb-4">
        {[
          { id: 'all', label: 'All Messages' },
          { id: 'unread', label: 'Unread' },
          { id: 'read', label: 'Read' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterMode(tab.id)}
            className={`btn btn-sm ${
              filterMode === tab.id ? 'btn-primary' : 'btn-outline-secondary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <SkeletonLoader count={3} colClass="col-12" />
      ) : filteredMessages.length === 0 ? (
        <EmptyState
          icon="bi-envelope-open"
          title="No messages found"
          description="Incoming support and employer verification messages will appear here."
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {filteredMessages.map((msg) => (
            <div
              key={msg.id}
              className="cc-card p-4"
              style={{
                borderLeft: msg.read ? undefined : '4px solid var(--cc-primary)',
              }}
            >
              <div className="d-flex flex-column flex-md-row align-items-md-start justify-content-between gap-3">
                <div>
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                    <h2 className="h6 fw-bold mb-0">{msg.subject}</h2>
                    {!msg.read && (
                      <span className="badge rounded-pill cc-badge-soft-primary">Unread</span>
                    )}
                  </div>
                  <div className="small cc-text-muted mb-2">
                    From <strong className="cc-text-strong">{msg.name}</strong> ({msg.email}) •{' '}
                    {(msg.createdAt || '').split('T')[0]}
                  </div>
                  <p className="small cc-text-muted mb-0">{msg.message}</p>
                </div>

                <div className="d-flex flex-wrap gap-2 flex-shrink-0">
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => setViewMessage(msg)}
                  >
                    View
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => handleToggleRead(msg)}
                  >
                    {msg.read ? 'Mark Unread' : 'Mark Read'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => setDeleteTarget(msg)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        show={Boolean(viewMessage)}
        title={viewMessage?.subject || 'Contact Message'}
        size="md"
        onClose={() => setViewMessage(null)}
        footer={
          viewMessage && (
            <>
              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={() => handleToggleRead(viewMessage)}
              >
                {viewMessage.read ? 'Mark Unread' : 'Mark Read'}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setViewMessage(null)}
              >
                Close
              </button>
            </>
          )
        }
      >
        {viewMessage && (
          <div className="small d-flex flex-column gap-2">
            <div><strong>From:</strong> {viewMessage.name}</div>
            <div><strong>Email:</strong> {viewMessage.email}</div>
            <div><strong>Received:</strong> {(viewMessage.createdAt || '').replace('T', ' ').slice(0, 16)}</div>
            <hr className="my-2" />
            <p className="cc-text-muted mb-0">{viewMessage.message}</p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        show={Boolean(deleteTarget)}
        title="Delete Message"
        message={`Delete message "${deleteTarget?.subject}" from ${deleteTarget?.name}?`}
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

export default ManageMessagesPage;
