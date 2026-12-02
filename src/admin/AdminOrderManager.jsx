import { useState, useMemo } from 'react';
import {
  FiShoppingBag,
  FiSearch,
  FiMail,
  FiPhone,
  FiMapPin,
  FiClock,
  FiTrash2
} from 'react-icons/fi';
import { adminApi } from '../services/adminApi';
import { formatINR } from '../data/productsData';

const ORDER_STATUSES = ['Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const getStatusPillClass = (status) => {
  if (status === 'Delivered') return 'success';
  if (status === 'Cancelled') return 'danger';
  return 'warning';
};

export default function AdminOrderManager({
  orders = [],
  onRefresh,
  onError,
  onSuccess
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'All' && order.orderStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const orderIdMatch = (order.orderId || '').toLowerCase().includes(q);
      const nameMatch = (order.customerDetails?.name || '').toLowerCase().includes(q);
      const emailMatch = (order.customerDetails?.email || '').toLowerCase().includes(q);
      const itemMatch = (order.items || []).some((i) =>
        (i.name || '').toLowerCase().includes(q)
      );
      return orderIdMatch || nameMatch || emailMatch || itemMatch;
    });
  }, [orders, statusFilter, searchTerm]);

  const handleStatusChange = async (order, nextStatus) => {
    if (order.orderStatus === nextStatus) return;
    setUpdatingId(order._id);
    try {
      await adminApi.updateOrderStatus(order._id, { orderStatus: nextStatus });
      onSuccess(`Order ${order.orderId} updated to ${nextStatus}.`);
      onRefresh();
    } catch (err) {
      onError(err.message || 'Failed to update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteOrder = async (order) => {
    const confirmed = window.confirm(
      `Delete order ${order.orderId} from ${order.customerDetails?.name || 'client'}?`
    );
    if (!confirmed) return;

    try {
      await adminApi.deleteOrder(order._id);
      onSuccess(`Order ${order.orderId} deleted.`);
      onRefresh();
    } catch (err) {
      onError(err.message || 'Failed to delete order.');
    }
  };

  const confirmedCount = orders.filter((o) => o.orderStatus === 'Confirmed').length;

  return (
    <div className="jea-orders-view">
      {/* Header Bar */}
      <div className="jea-section-bar">
        <div className="jea-section-title-wrap">
          <h2>Customer Orders &amp; Acquisitions</h2>
          <p>Review demo checkout orders, delivery addresses, items, and fulfillment status</p>
        </div>

        {confirmedCount > 0 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(212, 175, 55, 0.14)',
              border: '1px solid rgba(212, 175, 55, 0.35)',
              padding: '6px 14px',
              borderRadius: '20px',
              color: '#f7e7b4',
              fontSize: '0.8rem'
            }}
          >
            <FiShoppingBag />
            <span>{confirmedCount} newly confirmed order(s)</span>
          </div>
        )}
      </div>

      {/* Main Data Card */}
      <div className="jea-data-card">
        <div className="jea-table-toolbar">
          <div className="jea-table-search">
            <FiSearch style={{ color: '#9aa1b3', flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Search Order ID, client, or product..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="jea-table-filters" style={{ flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`jea-btn-action ${statusFilter === 'All' ? 'approve' : ''}`}
              onClick={() => setStatusFilter('All')}
            >
              All ({orders.length})
            </button>
            {ORDER_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                className={`jea-btn-action ${statusFilter === st ? 'approve' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st} ({orders.filter((o) => o.orderStatus === st).length})
              </button>
            ))}
          </div>
        </div>

        <div className="jea-table-responsive">
          <table className="jea-admin-table">
            <thead>
              <tr>
                <th>Order ID &amp; Date</th>
                <th>Customer Details</th>
                <th>Delivery Address</th>
                <th>Products &amp; Quantities</th>
                <th>Total &amp; Payment</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => {
                  const dateStr = order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })
                    : '';

                  return (
                    <tr key={order._id || order.orderId}>
                      <td>
                        <span className="jea-item-title" style={{ color: '#d4af37' }}>
                          {order.orderId}
                        </span>
                        {dateStr && (
                          <span
                            style={{
                              fontSize: '0.68rem',
                              color: '#9aa1b3',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              marginTop: '4px'
                            }}
                          >
                            <FiClock />
                            {dateStr}
                          </span>
                        )}
                      </td>

                      <td>
                        <span className="jea-item-title">{order.customerDetails?.name}</span>
                        <span className="jea-item-subtitle" style={{ color: '#d4af37' }}>
                          <FiMail style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                          {order.customerDetails?.email}
                        </span>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            color: '#9aa1b3',
                            display: 'block',
                            marginTop: '2px'
                          }}
                        >
                          <FiPhone style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                          {order.customerDetails?.phone}
                        </span>
                      </td>

                      <td style={{ minWidth: '180px' }}>
                        <div style={{ fontSize: '0.78rem', color: '#e5e7eb', lineHeight: 1.45 }}>
                          <FiMapPin
                            style={{
                              marginRight: '4px',
                              color: '#d4af37',
                              verticalAlign: 'middle'
                            }}
                          />
                          {order.deliveryAddress?.street}, {order.deliveryAddress?.city}
                          <div style={{ color: '#9aa1b3', fontSize: '0.72rem', marginTop: '2px' }}>
                            {order.deliveryAddress?.state} - {order.deliveryAddress?.postalCode},{' '}
                            {order.deliveryAddress?.country}
                          </div>
                        </div>
                      </td>

                      <td style={{ minWidth: '210px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          {(order.items || []).map((item, idx) => (
                            <div
                              key={`${item.productId}-${idx}`}
                              style={{ fontSize: '0.78rem', color: '#e5e7eb' }}
                            >
                              <span>{item.name}</span>{' '}
                              <span style={{ color: '#d4af37', fontWeight: 600 }}>
                                × {item.quantity}
                              </span>
                            </div>
                          ))}
                        </div>
                        {order.notes && (
                          <div style={{ fontSize: '0.7rem', color: '#9aa1b3', marginTop: '5px' }}>
                            Note: {order.notes}
                          </div>
                        )}
                      </td>

                      <td>
                        <div className="jea-price-cell">{formatINR(order.totalAmount || 0)}</div>
                        <span className="jea-item-subtitle" style={{ marginTop: '3px' }}>
                          {order.paymentMethod} • {order.paymentStatus}
                        </span>
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <span className={`jea-status-pill ${getStatusPillClass(order.orderStatus)}`}>
                            {order.orderStatus}
                          </span>
                          <select
                            aria-label={`Update status for ${order.orderId}`}
                            className="jea-admin-select"
                            value={order.orderStatus}
                            disabled={updatingId === order._id}
                            onChange={(e) => handleStatusChange(order, e.target.value)}
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      <td>
                        <div className="jea-action-buttons" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="jea-btn-action delete"
                            onClick={() => handleDeleteOrder(order)}
                            title="Delete Order"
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
                  <td colSpan="7" className="jea-table-empty">
                    <FiShoppingBag className="jea-empty-icon" />
                    <div>No customer orders found.</div>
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
