import { useState, useMemo } from 'react';
import { FiSend, FiSearch, FiCopy, FiTrash2, FiCheck, FiUsers } from 'react-icons/fi';
import { adminApi } from '../services/adminApi';

export default function AdminNewsletterManager({
  subscribers = [],
  onRefresh,
  onError,
  onSuccess
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [copied, setCopied] = useState(false);

  const filteredSubscribers = useMemo(() => {
    return subscribers.filter((s) => {
      const term = searchTerm.toLowerCase().trim();
      return !term || s.email?.toLowerCase().includes(term);
    });
  }, [subscribers, searchTerm]);

  const handleCopyAll = () => {
    const emailsList = subscribers.map((s) => s.email).join(', ');
    navigator.clipboard.writeText(emailsList).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
      onSuccess(`Copied ${subscribers.length} subscriber email addresses to clipboard.`);
    }).catch(() => {
      onError('Failed to copy to clipboard.');
    });
  };

  const handleDelete = async (subscriber) => {
    const confirmDelete = window.confirm(
      `Remove "${subscriber.email}" from the JEA Privilege Circle?`
    );
    if (!confirmDelete) return;

    try {
      await adminApi.deleteSubscriber(subscriber._id || subscriber.email);
      onSuccess(`Subscriber ${subscriber.email} removed.`);
      onRefresh();
    } catch (err) {
      onError(err.message || 'Failed to remove subscriber.');
    }
  };

  return (
    <div className="jea-newsletter-view">
      
      {/* Header Bar */}
      <div className="jea-section-bar">
        <div className="jea-section-title-wrap">
          <h2>Privilege Circle & Gazette Subscribers</h2>
          <p>Clients registered for advance parure previews and private salon monographs</p>
        </div>

        <button
          type="button"
          className="jea-btn-gold"
          onClick={handleCopyAll}
          disabled={subscribers.length === 0}
        >
          {copied ? <FiCheck /> : <FiCopy />}
          <span>{copied ? 'Emails Copied!' : 'Copy All Emails'}</span>
        </button>
      </div>

      {/* Main Table Card */}
      <div className="jea-data-card">
        
        {/* Toolbar */}
        <div className="jea-table-toolbar">
          <div className="jea-table-search">
            <FiSearch style={{ color: '#9aa1b3' }} />
            <input
              type="text"
              placeholder="Search subscriber email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div style={{ fontSize: '0.8rem', color: '#9aa1b3' }}>
            Total Active Subscribers: <strong style={{ color: '#d4af37' }}>{subscribers.length}</strong>
          </div>
        </div>

        {/* Table */}
        <div className="jea-table-responsive">
          <table className="jea-admin-table">
            <thead>
              <tr>
                <th>Subscriber Email</th>
                <th>Joined Date</th>
                <th>Privilege Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSubscribers.length > 0 ? (
                filteredSubscribers.map((s, index) => {
                  const dateStr = s.subscribedAt || s.createdAt
                    ? new Date(s.subscribedAt || s.createdAt).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric'
                      })
                    : 'Place Vendôme Archive';

                  return (
                    <tr key={s._id || s.email || index}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(212, 175, 55, 0.1)', color: '#d4af37', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>
                            <FiSend />
                          </div>
                          <div>
                            <span className="jea-item-title">{s.email}</span>
                            <span className="jea-item-subtitle">Maison Gazette Recipient</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.8rem', color: '#9aa1b3' }}>
                          {dateStr}
                        </span>
                      </td>
                      <td>
                        <span className="jea-status-pill success">Subscribed</span>
                      </td>
                      <td>
                        <div className="jea-action-buttons" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="jea-btn-action delete"
                            onClick={() => handleDelete(s)}
                            title="Remove Subscriber"
                          >
                            <FiTrash2 />
                            <span>Remove</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="4" className="jea-table-empty">
                    <FiUsers className="jea-empty-icon" />
                    <div>No subscribers found matching search.</div>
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

