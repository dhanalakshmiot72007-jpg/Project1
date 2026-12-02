import { FiPackage, FiLayers, FiStar, FiMail, FiSend, FiShoppingBag, FiCheck, FiArrowRight } from 'react-icons/fi';

export default function AdminDashboardOverview({
  stats,
  recentData,
  onNavigateTab,
  onQuickApproveReview,
  onQuickMarkContactRead
}) {
  return (
    <div className="jea-overview-view">
      
      {/* 5 Primary KPI Cards */}
      <div className="jea-kpi-grid">
        
        {/* Customer Orders */}
        <div className="jea-kpi-card" onClick={() => onNavigateTab('orders')} style={{ cursor: 'pointer' }}>
          <div className="jea-kpi-top">
            <span className="jea-kpi-label">Customer Orders</span>
            <div className="jea-kpi-icon-wrap">
              <FiShoppingBag />
            </div>
          </div>
          <h3 className="jea-kpi-val">{stats.totalOrders ?? 0}</h3>
          <div className="jea-kpi-meta">
            {stats.confirmedOrders > 0 ? (
              <span className="jea-kpi-pill warning">{stats.confirmedOrders} Confirmed</span>
            ) : (
              <span className="jea-kpi-pill success">Order Ledger</span>
            )}
            <span>View Orders &rarr;</span>
          </div>
        </div>

        {/* Total Products */}
        <div className="jea-kpi-card" onClick={() => onNavigateTab('products')} style={{ cursor: 'pointer' }}>
          <div className="jea-kpi-top">
            <span className="jea-kpi-label">Total Products</span>
            <div className="jea-kpi-icon-wrap">
              <FiPackage />
            </div>
          </div>
          <h3 className="jea-kpi-val">{stats.totalProducts ?? 0}</h3>
          <div className="jea-kpi-meta">
            <span className="jea-kpi-pill success">Live Catalog</span>
            <span>View All &rarr;</span>
          </div>
        </div>

        {/* Total Categories */}
        <div className="jea-kpi-card" onClick={() => onNavigateTab('categories')} style={{ cursor: 'pointer' }}>
          <div className="jea-kpi-top">
            <span className="jea-kpi-label">Categories</span>
            <div className="jea-kpi-icon-wrap">
              <FiLayers />
            </div>
          </div>
          <h3 className="jea-kpi-val">{stats.totalCategories ?? 0}</h3>
          <div className="jea-kpi-meta">
            <span className="jea-kpi-pill success">Curated Collections</span>
            <span>Manage &rarr;</span>
          </div>
        </div>

        {/* Total Reviews */}
        <div className="jea-kpi-card" onClick={() => onNavigateTab('reviews')} style={{ cursor: 'pointer' }}>
          <div className="jea-kpi-top">
            <span className="jea-kpi-label">Customer Reviews</span>
            <div className="jea-kpi-icon-wrap">
              <FiStar />
            </div>
          </div>
          <h3 className="jea-kpi-val">{stats.totalReviews ?? 0}</h3>
          <div className="jea-kpi-meta">
            {stats.pendingReviews > 0 ? (
              <span className="jea-kpi-pill warning">{stats.pendingReviews} Pending Approval</span>
            ) : (
              <span className="jea-kpi-pill success">All Approved</span>
            )}
            <span>Moderate &rarr;</span>
          </div>
        </div>

        {/* Total Contact Messages */}
        <div className="jea-kpi-card" onClick={() => onNavigateTab('contacts')} style={{ cursor: 'pointer' }}>
          <div className="jea-kpi-top">
            <span className="jea-kpi-label">Concierge Inquiries</span>
            <div className="jea-kpi-icon-wrap">
              <FiMail />
            </div>
          </div>
          <h3 className="jea-kpi-val">{stats.totalContacts ?? 0}</h3>
          <div className="jea-kpi-meta">
            {stats.unreadContacts > 0 ? (
              <span className="jea-kpi-pill warning">{stats.unreadContacts} Unread</span>
            ) : (
              <span className="jea-kpi-pill success">All Responded</span>
            )}
            <span>Inspect &rarr;</span>
          </div>
        </div>

        {/* Newsletter Subscribers */}
        <div className="jea-kpi-card" onClick={() => onNavigateTab('newsletter')} style={{ cursor: 'pointer' }}>
          <div className="jea-kpi-top">
            <span className="jea-kpi-label">Privilege Circle</span>
            <div className="jea-kpi-icon-wrap">
              <FiSend />
            </div>
          </div>
          <h3 className="jea-kpi-val">{stats.newsletterSubscribers ?? 0}</h3>
          <div className="jea-kpi-meta">
            <span className="jea-kpi-pill success">Subscribers</span>
            <span>View List &rarr;</span>
          </div>
        </div>

      </div>

      {/* Two Column Summary Layout */}
      <div className="row g-4">
        
        {/* Left Column: Recent Concierge Inquiries */}
        <div className="col-12 col-lg-6">
          <div className="jea-data-card h-100">
            <div className="jea-table-toolbar">
              <div className="jea-section-title-wrap">
                <h2 style={{ fontSize: '1.05rem' }}>Recent Client Inquiries</h2>
                <p>Direct communication from salon clients</p>
              </div>
              <button
                type="button"
                className="jea-btn-action"
                onClick={() => onNavigateTab('contacts')}
              >
                <span>View All Inquiries</span>
                <FiArrowRight />
              </button>
            </div>

            <div className="jea-table-responsive">
              <table className="jea-admin-table">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Subject</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentData?.contacts && recentData.contacts.length > 0 ? (
                    recentData.contacts.map((c) => (
                      <tr key={c._id || c.email}>
                        <td>
                          <span className="jea-item-title">{c.name}</span>
                          <span className="jea-item-subtitle">{c.email}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.8rem', color: '#d1d5db' }}>{c.subject}</span>
                        </td>
                        <td>
                          {c.isRead ? (
                            <span className="jea-status-pill success">Read</span>
                          ) : (
                            <span className="jea-status-pill warning">New</span>
                          )}
                        </td>
                        <td>
                          {!c.isRead && (
                            <button
                              type="button"
                              className="jea-btn-action approve"
                              title="Mark as Read"
                              onClick={() => onQuickMarkContactRead(c._id)}
                            >
                              <FiCheck />
                              <span>Mark Read</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center py-4 text-muted">
                        No recent client inquiries.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Pending Customer Reviews */}
        <div className="col-12 col-lg-6">
          <div className="jea-data-card h-100">
            <div className="jea-table-toolbar">
              <div className="jea-section-title-wrap">
                <h2 style={{ fontSize: '1.05rem' }}>Customer Review Moderation</h2>
                <p>Verify reviews before public atelier publication</p>
              </div>
              <button
                type="button"
                className="jea-btn-action"
                onClick={() => onNavigateTab('reviews')}
              >
                <span>View All Reviews</span>
                <FiArrowRight />
              </button>
            </div>

            <div className="jea-table-responsive">
              <table className="jea-admin-table">
                <thead>
                  <tr>
                    <th>Reviewer</th>
                    <th>Rating</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentData?.reviews && recentData.reviews.length > 0 ? (
                    recentData.reviews.map((r) => (
                      <tr key={r._id || r.name}>
                        <td>
                          <span className="jea-item-title">{r.name}</span>
                          <span className="jea-item-subtitle">{r.pieceAcquired || 'High Jewellery'}</span>
                        </td>
                        <td>
                          <span style={{ color: '#d4af37', fontWeight: 'bold' }}>
                            {'★'.repeat(r.rating || 5)}
                          </span>
                        </td>
                        <td>
                          {r.isApproved ? (
                            <span className="jea-status-pill success">Approved</span>
                          ) : (
                            <span className="jea-status-pill warning">Pending</span>
                          )}
                        </td>
                        <td>
                          {!r.isApproved ? (
                            <button
                              type="button"
                              className="jea-btn-action approve"
                              onClick={() => onQuickApproveReview(r._id)}
                            >
                              <FiCheck />
                              <span>Approve</span>
                            </button>
                          ) : (
                            <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Live on Site</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center py-4 text-muted">
                        No customer reviews logged yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}

