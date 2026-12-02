import { useState, useMemo } from 'react';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiSearch,
  FiX,
  FiCheck
} from 'react-icons/fi';
import { formatINR } from '../data/productsData';
import { adminApi } from '../services/adminApi';

const SERVER_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:5000'
).replace(/\/api\/?$/, '').replace(/\/+$/, '');

const DEFAULT_CATEGORIES = [
  { slug: 'engagement-bridal', name: 'Engagement & Bridal' },
  { slug: 'watches', name: 'Watches' },
  { slug: 'jewellery', name: 'Jewellery' },
  { slug: 'diamond-jewellery', name: 'Diamond Jewellery' }
];

export default function AdminProductManager({
  products = [],
  categories = [],
  onRefresh,
  onError,
  onSuccess
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentEditId, setCurrentEditId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const initialForm = {
    productId: '',
    name: '',
    category: 'engagement-bridal',
    subCategory: '',
    price: '',
    tag: '',
    metal: '',
    gemstone: '',
    caratWeight: '',
    description: '',
    image: '',
    isAvailable: true
  };

  const [formData, setFormData] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const activeCategories = categories.length > 0 ? categories : DEFAULT_CATEGORIES;

  // Filtered products list
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCategoryFilter === 'all' || p.category === selectedCategoryFilter;
      const term = searchTerm.toLowerCase().trim();
      const matchSearch =
        !term ||
        p.name?.toLowerCase().includes(term) ||
        p.productId?.toLowerCase().includes(term) ||
        p.description?.toLowerCase().includes(term) ||
        p.gemstone?.toLowerCase().includes(term) ||
        p.metal?.toLowerCase().includes(term);

      return matchCat && matchSearch;
    });
  }, [products, selectedCategoryFilter, searchTerm]);

  // Open Create Modal
  const handleOpenCreate = () => {
    setIsEditing(false);
    setCurrentEditId(null);
    setFormData({
      ...initialForm,
      category: activeCategories[0]?.slug || 'engagement-bridal'
    });
    setImageFile(null);
    setImagePreview('');
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (prod) => {
    setIsEditing(true);
    setCurrentEditId(prod._id || prod.productId);
    setFormData({
      productId: prod.productId || '',
      name: prod.name || '',
      category: prod.category || 'engagement-bridal',
      subCategory: prod.subCategory || '',
      price: prod.price || '',
      tag: prod.tag || '',
      metal: prod.metal || '',
      gemstone: prod.gemstone || '',
      caratWeight: prod.caratWeight || '',
      description: prod.description || '',
      image: prod.image || '',
      isAvailable: prod.isAvailable !== undefined ? prod.isAvailable : true
    });
    setImageFile(null);
    setImagePreview(prod.image || '');
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      onError('Product name is required.');
      return;
    }
    if (!formData.price) {
      onError('Price is required.');
      return;
    }
    if (!imageFile && !formData.image.trim()) {
      onError('Product image is required (choose file or enter URL).');
      return;
    }

    setIsSubmitting(true);
    try {
      let payload;
      if (imageFile) {
        payload = new FormData();
        Object.keys(formData).forEach((k) => {
          payload.append(k, formData[k]);
        });
        payload.append('imageFile', imageFile);
      } else {
        payload = { ...formData, price: Number(formData.price) };
      }

      if (isEditing) {
        await adminApi.updateProduct(currentEditId, payload);
        onSuccess(`Product '${formData.name}' updated successfully.`);
      } else {
        await adminApi.createProduct(payload);
        onSuccess(`Product '${formData.name}' created successfully.`);
      }

      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      onError(err.message || 'Failed to save product.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (prod) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to permanently remove "${prod.name}" (${prod.productId}) from the maison collection?`
    );
    if (!confirmDelete) return;

    try {
      await adminApi.deleteProduct(prod._id || prod.productId);
      onSuccess(`Product "${prod.name}" deleted successfully.`);
      onRefresh();
    } catch (err) {
      onError(err.message || 'Failed to delete product.');
    }
  };

  return (
    <div className="jea-products-view">
      
      {/* Header Bar */}
      <div className="jea-section-bar">
        <div className="jea-section-title-wrap">
          <h2>Product Inventory Management</h2>
          <p>Create, modify, price, and curate high-jewellery masterpieces</p>
        </div>

        <button
          type="button"
          className="jea-btn-gold"
          onClick={handleOpenCreate}
        >
          <FiPlus />
          <span>Add New Product</span>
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
              placeholder="Search by name, metal, gem..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="jea-table-filters">
            <label style={{ fontSize: '0.75rem', color: '#9aa1b3' }}>Category:</label>
            <select
              className="jea-admin-select"
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories ({products.length})</option>
              {activeCategories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="jea-table-responsive">
          <table className="jea-admin-table">
            <thead>
              <tr>
                <th>Piece</th>
                <th>Category</th>
                <th>Price (INR)</th>
                <th>Attributes</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((p) => {
                  const resolvedImg = p.image?.startsWith('/uploads')
                    ? `${SERVER_BASE}${p.image}`
                    : p.image;

                  return (
                    <tr key={p._id || p.productId}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={resolvedImg}
                            alt={p.name}
                            className="jea-product-thumb"
                            onError={(e) => {
                              e.currentTarget.src =
                                'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=200&q=80';
                            }}
                          />
                          <div>
                            <span className="jea-item-title">{p.name}</span>
                            <span className="jea-item-subtitle">
                              ID: {p.productId} {p.subCategory ? `• ${p.subCategory}` : ''}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.8rem', color: '#d4af37', textTransform: 'capitalize' }}>
                          {p.category?.replace('-', ' ')}
                        </span>
                      </td>
                      <td>
                        <span className="jea-price-cell">{formatINR(p.price)}</span>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.74rem', color: '#9aa1b3', display: 'block' }}>
                          {p.metal || 'Precious Metal'} {p.caratWeight ? `• ${p.caratWeight}` : ''}
                        </span>
                        {p.tag && (
                          <span style={{ fontSize: '0.65rem', color: '#fbbf24', textTransform: 'uppercase' }}>
                            ★ {p.tag}
                          </span>
                        )}
                      </td>
                      <td>
                        {p.isAvailable ? (
                          <span className="jea-status-pill success">In Stock</span>
                        ) : (
                          <span className="jea-status-pill danger">Archived</span>
                        )}
                      </td>
                      <td>
                        <div className="jea-action-buttons" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="jea-btn-action"
                            onClick={() => handleOpenEdit(p)}
                            title="Edit Product"
                          >
                            <FiEdit2 />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            className="jea-btn-action delete"
                            onClick={() => handleDelete(p)}
                            title="Delete Product"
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
                  <td colSpan="6" className="jea-table-empty">
                    <FiSearch className="jea-empty-icon" />
                    <div>No jewellery pieces matching your criteria.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* ================= ADD / EDIT PRODUCT MODAL ================= */}
      {isModalOpen && (
        <div className="jea-admin-modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="jea-admin-modal" onClick={(e) => e.stopPropagation()}>
            
            <div className="jea-modal-header">
              <h3 className="jea-modal-title">
                {isEditing ? 'Edit High-Jewellery Piece' : 'Add New High-Jewellery Piece'}
              </h3>
              <button
                type="button"
                className="jea-modal-close"
                onClick={() => setIsModalOpen(false)}
              >
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="jea-modal-body">
                
                <div className="row g-3">
                  
                  {/* Name */}
                  <div className="col-12 col-md-8">
                    <label className="jea-form-label">Piece Name *</label>
                    <input
                      type="text"
                      className="jea-admin-input"
                      placeholder="e.g. Seraphina Oval Solitaire Parure"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  {/* Product ID */}
                  <div className="col-12 col-md-4">
                    <label className="jea-form-label">Product ID</label>
                    <input
                      type="text"
                      className="jea-admin-input"
                      placeholder="e.g. JEA-EB-01 (Auto if blank)"
                      value={formData.productId}
                      onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                    />
                  </div>

                  {/* Category */}
                  <div className="col-12 col-md-6">
                    <label className="jea-form-label">Category *</label>
                    <select
                      className="jea-admin-input"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      required
                    >
                      {activeCategories.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* SubCategory */}
                  <div className="col-12 col-md-6">
                    <label className="jea-form-label">Sub-Category</label>
                    <input
                      type="text"
                      className="jea-admin-input"
                      placeholder="e.g. Engagement Rings, Tourbillon"
                      value={formData.subCategory}
                      onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                    />
                  </div>

                  {/* Price */}
                  <div className="col-12 col-md-6">
                    <label className="jea-form-label">Price (INR ₹) *</label>
                    <input
                      type="number"
                      className="jea-admin-input"
                      placeholder="e.g. 1250000"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      required
                      min="0"
                    />
                  </div>

                  {/* Tag / Collection Badge */}
                  <div className="col-12 col-md-6">
                    <label className="jea-form-label">Collection Tag</label>
                    <input
                      type="text"
                      className="jea-admin-input"
                      placeholder="e.g. Atelier Signature, Haute Couture"
                      value={formData.tag}
                      onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                    />
                  </div>

                  {/* Metal */}
                  <div className="col-12 col-md-4">
                    <label className="jea-form-label">Metal</label>
                    <input
                      type="text"
                      className="jea-admin-input"
                      placeholder="e.g. 18K White Gold"
                      value={formData.metal}
                      onChange={(e) => setFormData({ ...formData, metal: e.target.value })}
                    />
                  </div>

                  {/* Gemstone */}
                  <div className="col-12 col-md-4">
                    <label className="jea-form-label">Gemstone</label>
                    <input
                      type="text"
                      className="jea-admin-input"
                      placeholder="e.g. Flawless Diamond"
                      value={formData.gemstone}
                      onChange={(e) => setFormData({ ...formData, gemstone: e.target.value })}
                    />
                  </div>

                  {/* Carat Weight */}
                  <div className="col-12 col-md-4">
                    <label className="jea-form-label">Carat Weight</label>
                    <input
                      type="text"
                      className="jea-admin-input"
                      placeholder="e.g. 2.50 Carats"
                      value={formData.caratWeight}
                      onChange={(e) => setFormData({ ...formData, caratWeight: e.target.value })}
                    />
                  </div>

                  {/* Description */}
                  <div className="col-12">
                    <label className="jea-form-label">Description</label>
                    <textarea
                      rows={3}
                      className="jea-admin-input"
                      placeholder="Maison craftsmanship notes, provenance, and facet details..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>

                  {/* Image Options: Upload File or Image URL */}
                  <div className="col-12 col-md-6">
                    <label className="jea-form-label">Upload Image File</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="file"
                        accept="image/*"
                        className="jea-admin-input"
                        onChange={handleFileChange}
                      />
                    </div>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="jea-form-label">Or Image URL</label>
                    <input
                      type="url"
                      className="jea-admin-input"
                      placeholder="https://images.unsplash.com/..."
                      value={formData.image}
                      onChange={(e) => {
                        setFormData({ ...formData, image: e.target.value });
                        if (!imageFile) setImagePreview(e.target.value);
                      }}
                    />
                  </div>

                  {/* Image Preview Box */}
                  {imagePreview && (
                    <div className="col-12">
                      <span className="jea-form-label">Image Preview:</span>
                      <div className="jea-image-preview-box">
                        <img
                          src={
                            imagePreview.startsWith('/uploads')
                              ? `${SERVER_BASE}${imagePreview}`
                              : imagePreview
                          }
                          alt="Preview"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Availability Toggle */}
                  <div className="col-12">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={formData.isAvailable}
                        onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                      />
                      <span style={{ fontSize: '0.85rem', color: '#fff' }}>
                        Item is Available in Atelier Catalog (Publicly Visible)
                      </span>
                    </label>
                  </div>

                </div>

              </div>

              <div className="jea-modal-footer">
                <button
                  type="button"
                  className="jea-btn-cancel"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="jea-btn-gold"
                  disabled={isSubmitting}
                >
                  <FiCheck />
                  <span>{isSubmitting ? 'Saving...' : isEditing ? 'Update Piece' : 'Create Piece'}</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}

