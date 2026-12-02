import { useState, useMemo } from 'react';
import { FiCheck, FiTrash2, FiStar, FiAlertCircle } from 'react-icons/fi';
import { adminApi } from '../services/adminApi';

export default function AdminReviewManager({
  reviews = [],
  onRefresh,
  onError,
  onSuccess
}) {
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'pending', 'approved'

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (filterStatus === 'pending') return !r.isApproved;
      if (filterStatus === 'approved') return r.isApproved;
      return true;
    });
  }, [reviews, filterStatus]);

  const handleToggleApprove = async (review) => {
    const nextStatus = !review.isApproved;
    try {
      await adminApi.approveReview(review._id, nextStatus);
      onSuccess(
        `Review by ${review.name} is now ${nextStatus ? 'approved and live on public site' : 'moved to pending moderation'}.`
      );
      onRefresh();
    } catch (err) {
      onError(err.message || 'Failed to update review status.');
    }
  };

  const handleDelete = async (review) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to permanently delete the review by ${review.name}?`
    );
    if (!confirmDelete) return;

    try {
      await adminApi.deleteReview(review._id);
      onSuccess(`Review by ${review.name} deleted.`);
      onRefresh();
    } catch (err) {
      onError(err.message || 'Failed to delete review.');
    }
  };

  const pendingCount = reviews.filter((r) => !r.isApproved).length;

  return (
    <div className="jea-reviews-view">
      
      {/* Header Bar */}
      <div className="jea-section-bar">
        <div className="jea-section-title-wrap">
          <h2>Customer Review Moderation</h2>
          <p>Verify and curate client testimonials before public atelier showcase</p>
        </div>

        {pendingCount > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.35)', padding: '6px 14px', borderRadius: '20px', color: '#fbbf24', fontSize: '0.8rem' }}>
            <FiAlertCircle />
            <span>{pendingCount} review(s) awaiting approval</span>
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
              className={`jea-btn-action ${filterStatus === 'all' ? 'approve' : ''}`}
              onClick={() => setFilterStatus('all')}
            >
              All Reviews ({reviews.length})
            </button>
            <button
              type="button"
              className={`jea-btn-action ${filterStatus === 'pending' ? 'approve' : ''}`}
              onClick={() => setFilterStatus('pending')}
            >
              Pending Moderation ({pendingCount})
            </button>
            <button
              type="button"
              className={`jea-btn-action ${filterStatus === 'approved' ? 'approve' : ''}`}
              onClick={() => setFilterStatus('approved')}
            >
              Approved & Live ({reviews.length - pendingCount})
            </button>
          </div>
        </div>

        {/* Reviews Table */}
        <div className="jea-table-responsive">
          <table className="jea-admin-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Piece Acquired</th>
                <th>Rating</th>
                <th style={{ width: '40%' }}>Feedback Monograph</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReviews.length > 0 ? (
                filteredReviews.map((r) => (
                  <tr key={r._id || r.name}>
                    <td>
                      <span className="jea-item-title">{r.name}</span>
                      <span className="jea-item-subtitle">{r.location || 'Place Vendôme'}</span>
                      {r.date && (
                        <span style={{ fontSize: '0.68rem', color: '#6b7280', display: 'block' }}>
                          {r.date}
                        </span>
                      )}
                    </td>
                    <td>
                      <span style={{ fontSize: '0.82rem', color: '#ffffff', display: 'block' }}>
                        {r.pieceAcquired || 'High Jewellery Piece'}
                      </span>
                      {r.metal && (
                        <span style={{ fontSize: '0.72rem', color: '#9aa1b3' }}>
                          {r.metal}
                        </span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: '#d4af37' }}>
                        {[...Array(r.rating || 5)].map((_, i) => (
                          <FiStar key={i} style={{ fill: '#d4af37', fontSize: '0.85rem' }} />
                        ))}
                      </div>
                    </td>
                    <td>
                      <p style={{ margin: 0, fontSize: '0.82rem', color: '#e5e7eb', lineHeight: 1.5 }}>
                        "{r.feedback}"
                      </p>
                    </td>
                    <td>
                      {r.isApproved ? (
                        <span className="jea-status-pill success">Approved & Live</span>
                      ) : (
                        <span className="jea-status-pill warning">Pending</span>
                      )}
                    </td>
                    <td>
                      <div className="jea-action-buttons" style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className={`jea-btn-action ${r.isApproved ? '' : 'approve'}`}
                          onClick={() => handleToggleApprove(r)}
                          title={r.isApproved ? 'Unpublish to Pending' : 'Approve for Public Website'}
                        >
                          <FiCheck />
                          <span>{r.isApproved ? 'Unpublish' : 'Approve'}</span>
                        </button>
                        <button
                          type="button"
                          className="jea-btn-action delete"
                          onClick={() => handleDelete(r)}
                          title="Delete Review"
                        >
                          <FiTrash2 />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="jea-table-empty">
                    <FiStar className="jea-empty-icon" />
                    <div>No reviews matching filter "{filterStatus}".</div>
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

