import { useState, useMemo } from 'react';
import { FiMail, FiPhone, FiCheck, FiTrash2, FiExternalLink, FiClock } from 'react-icons/fi';
import { adminApi } from '../services/adminApi';

export default function AdminContactManager({
  contacts = [],
  onRefresh,
  onError,
  onSuccess
}) {
  const [filterMode, setFilterMode] = useState('all'); // 'all', 'unread', 'read'

  const filteredContacts = useMemo(() => {
    return contacts.filter((c) => {
      if (filterMode === 'unread') return !c.isRead;
      if (filterMode === 'read') return c.isRead;
      return true;
    });
  }, [contacts, filterMode]);

  const handleToggleRead = async (contact) => {
    const nextRead = !contact.isRead;
    try {
      await adminApi.markContactRead(contact._id, nextRead);
      onSuccess(`Inquiry marked as ${nextRead ? 'read' : 'unread'}.`);
      onRefresh();
    } catch (err) {
      onError(err.message || 'Failed to update inquiry status.');
    }
  };

  const handleDelete = async (contact) => {
    const confirmDelete = window.confirm(
      `Delete inquiry from "${contact.name}" (${contact.email})?`
    );
    if (!confirmDelete) return;

    try {
      await adminApi.deleteContact(contact._id);
      onSuccess(`Inquiry deleted.`);
      onRefresh();
    } catch (err) {
      onError(err.message || 'Failed to delete inquiry.');
    }
  };

  const unreadCount = contacts.filter((c) => !c.isRead).length;

  return (
    <div className="jea-contacts-view">
      
      {/* Header Bar */}
      <div className="jea-section-bar">
        <div className="jea-section-title-wrap">
          <h2>Private Concierge Inquiries</h2>
          <p>Client correspondence, bespoke parure inquiries, and salon bookings</p>
        </div>

        {unreadCount > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.35)', padding: '6px 14px', borderRadius: '20px', color: '#fca5a5', fontSize: '0.8rem' }}>
            <FiMail />
            <span>{unreadCount} unread message(s)</span>
          </div>
        )}
      </div>

      {/* Main Table Card */}
      <div className="jea-data-card">
        
        {/* Toolbar Tabs */}
        <div className="jea-table-toolbar">
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className={`jea-btn-action ${filterMode === 'all' ? 'approve' : ''}`}
              onClick={() => setFilterMode('all')}
            >
              All Messages ({contacts.length})
            </button>
            <button
              type="button"
              className={`jea-btn-action ${filterMode === 'unread' ? 'approve' : ''}`}
              onClick={() => setFilterMode('unread')}
            >
              Unread ({unreadCount})
            </button>
            <button
              type="button"
              className={`jea-btn-action ${filterMode === 'read' ? 'approve' : ''}`}
              onClick={() => setFilterMode('read')}
            >
              Processed ({contacts.length - unreadCount})
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="jea-table-responsive">
          <table className="jea-admin-table">
            <thead>
              <tr>
                <th>Client Dossier</th>
                <th>Subject</th>
                <th style={{ width: '45%' }}>Message Monograph</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredContacts.length > 0 ? (
                filteredContacts.map((c) => {
                  const dateStr = c.createdAt
                    ? new Date(c.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })
                    : '';

                  return (
                    <tr key={c._id || c.email} style={{ background: !c.isRead ? 'rgba(212, 175, 55, 0.03)' : 'transparent' }}>
                      <td>
                        <span className="jea-item-title">{c.name}</span>
                        <a
                          href={`mailto:${c.email}`}
                          className="jea-item-subtitle"
                          style={{ color: '#d4af37', textDecoration: 'none' }}
                        >
                          <FiMail style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                          {c.email}
                        </a>
                        {c.phone && (
                          <span style={{ fontSize: '0.72rem', color: '#9aa1b3', display: 'block', marginTop: '2px' }}>
                            <FiPhone style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                            {c.phone}
                          </span>
                        )}
                        {dateStr && (
                          <span style={{ fontSize: '0.68rem', color: '#6b7280', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                            <FiClock />
                            {dateStr}
                          </span>
                        )}
                      </td>
                      <td>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff' }}>
                          {c.subject}
                        </span>
                      </td>
                      <td>
                        <p style={{ margin: 0, fontSize: '0.82rem', color: '#e5e7eb', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
                          {c.message}
                        </p>
                      </td>
                      <td>
                        {c.isRead ? (
                          <span className="jea-status-pill success">Read</span>
                        ) : (
                          <span className="jea-status-pill danger">New</span>
                        )}
                      </td>
                      <td>
                        <div className="jea-action-buttons" style={{ justifyContent: 'flex-end' }}>
                          <a
                            href={`mailto:${c.email}?subject=RE: ${encodeURIComponent(c.subject)}`}
                            className="jea-btn-action approve"
                            title="Reply to Client via Email"
                          >
                            <FiExternalLink />
                            <span>Reply</span>
                          </a>
                          <button
                            type="button"
                            className="jea-btn-action"
                            onClick={() => handleToggleRead(c)}
                            title={c.isRead ? 'Mark as Unread' : 'Mark as Read'}
                          >
                            <FiCheck />
                            <span>{c.isRead ? 'Unread' : 'Mark Read'}</span>
                          </button>
                          <button
                            type="button"
                            className="jea-btn-action delete"
                            onClick={() => handleDelete(c)}
                            title="Delete Inquiry"
                          >
                            <FiTrash2 />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="5" className="jea-table-empty">
                    <FiMail className="jea-empty-icon" />
                    <div>No inquiries found for "{filterMode}".</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}

