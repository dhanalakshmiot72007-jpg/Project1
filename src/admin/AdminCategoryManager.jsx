import { useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiLayers, FiX, FiCheck } from 'react-icons/fi';
import { adminApi } from '../services/adminApi';

export default function AdminCategoryManager({
  categories = [],
  onRefresh,
  onError,
  onSuccess
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentEditId, setCurrentEditId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const initialForm = {
    slug: '',
    name: '',
    eyebrow: '',
    heading: '',
    subtitle: '',
    badge: '',
    subCategories: ''
  };

  const [formData, setFormData] = useState(initialForm);

  const handleOpenCreate = () => {
    setIsEditing(false);
    setCurrentEditId(null);
    setFormData(initialForm);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setIsEditing(true);
    setCurrentEditId(cat._id || cat.slug);
    setFormData({
      slug: cat.slug || '',
      name: cat.name || '',
      eyebrow: cat.eyebrow || '',
      heading: cat.heading || '',
      subtitle: cat.subtitle || '',
      badge: cat.badge || '',
      subCategories: Array.isArray(cat.subCategories)
        ? cat.subCategories.join(', ')
        : (cat.subCategories || '')
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      onError('Category name is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        slug: formData.slug.trim() || formData.name.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-'),
        subCategories: formData.subCategories
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      };

      if (isEditing) {
        await adminApi.updateCategory(currentEditId, payload);
        onSuccess(`Category '${formData.name}' updated successfully.`);
      } else {
        await adminApi.createCategory(payload);
        onSuccess(`Category '${formData.name}' created successfully.`);
      }

      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      onError(err.message || 'Failed to save category.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (cat) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete category "${cat.name}"? Products under this category may become unassociated.`
    );
    if (!confirmDelete) return;

    try {
      await adminApi.deleteCategory(cat._id || cat.slug);
      onSuccess(`Category "${cat.name}" deleted successfully.`);
      onRefresh();
    } catch (err) {
      onError(err.message || 'Failed to delete category.');
    }
  };

  return (
    <div className="jea-categories-view">
      
      {/* Header Bar */}
      <div className="jea-section-bar">
        <div className="jea-section-title-wrap">
          <h2>Jewellery Categories & Salons</h2>
          <p>Organize collections into Haute Joaillerie, Horlogerie, and Bespoke parures</p>
        </div>

        <button
          type="button"
          className="jea-btn-gold"
          onClick={handleOpenCreate}
        >
          <FiPlus />
          <span>Add New Category</span>
        </button>
      </div>

      {/* Categories Grid */}
      <div className="row g-4">
        {categories.length > 0 ? (
          categories.map((cat) => (
            <div key={cat._id || cat.slug} className="col-12 col-md-6 col-xl-3">
              <div className="jea-kpi-card h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="jea-kpi-top">
                    <span className="jea-kpi-label">Slug: {cat.slug}</span>
                    <div className="jea-kpi-icon-wrap">
                      <FiLayers />
                    </div>
                  </div>

                  <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#fff', margin: '4px 0' }}>
                    {cat.name}
                  </h3>

                  {cat.badge && (
                    <span style={{ fontSize: '0.68rem', color: '#d4af37', letterSpacing: '0.15em', textTransform: 'uppercase', display: 'block', margin: '4px 0 10px 0' }}>
                      ✦ {cat.badge}
                    </span>
                  )}

                  <p style={{ fontSize: '0.78rem', color: '#9aa1b3', lineHeight: 1.4 }}>
                    {cat.subtitle || cat.heading || 'Curated high-jewellery collection.'}
                  </p>

                  {/* Subcategories list */}
                  {cat.subCategories && cat.subCategories.length > 0 && (
                    <div style={{ marginTop: '12px' }}>
                      <span style={{ fontSize: '0.68rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                        Subcategories ({cat.subCategories.length}):
                      </span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '6px' }}>
                        {cat.subCategories.slice(0, 4).map((sub, idx) => (
                          <span
                            key={idx}
                            style={{
                              fontSize: '0.68rem',
                              background: 'rgba(255,255,255,0.06)',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              color: '#d1d5db'
                            }}
                          >
                            {sub}
                          </span>
                        ))}
                        {cat.subCategories.length > 4 && (
                          <span style={{ fontSize: '0.68rem', color: '#d4af37' }}>
                            +{cat.subCategories.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ marginTop: '20px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.76rem', color: '#9aa1b3' }}>
                    {cat.productCount ?? 0} pieces
                  </span>

                  <div className="jea-action-buttons">
                    <button
                      type="button"
                      className="jea-btn-action"
                      onClick={() => handleOpenEdit(cat)}
                      title="Edit Category"
                    >
                      <FiEdit2 />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      className="jea-btn-action delete"
                      onClick={() => handleDelete(cat)}
                      title="Delete Category"
                    >
                      <FiTrash2 />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

              </div>
            </div>
          ))
        ) : (
          <div className="col-12">
            <div className="jea-data-card p-5 text-center text-muted">
              No categories found. Click "Add New Category" to establish a collection salon.
            </div>
          </div>
        )}
      </div>

      {/* ================= ADD / EDIT CATEGORY MODAL ================= */}
      {isModalOpen && (
        <div className="jea-admin-modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="jea-admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="jea-modal-header">
              <h3 className="jea-modal-title">
                {isEditing ? 'Edit Category' : 'Create New Jewellery Category'}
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
                  <div className="col-12 col-md-6">
                    <label className="jea-form-label">Category Name *</label>
                    <input
                      type="text"
                      className="jea-admin-input"
                      placeholder="e.g. Royal Emeralds Parure"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="jea-form-label">URL Identifier Slug *</label>
                    <input
                      type="text"
                      className="jea-admin-input"
                      placeholder="e.g. royal-emeralds"
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      disabled={isEditing}
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="jea-form-label">Atelier Eyebrow</label>
                    <input
                      type="text"
                      className="jea-admin-input"
                      placeholder="e.g. SACRED VOWS & FOREVER HEIRLOOMS"
                      value={formData.eyebrow}
                      onChange={(e) => setFormData({ ...formData, eyebrow: e.target.value })}
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="jea-form-label">Collection Badge</label>
                    <input
                      type="text"
                      className="jea-admin-input"
                      placeholder="e.g. PLACE VENDÔME ARCHIVE"
                      value={formData.badge}
                      onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    />
                  </div>

                  <div className="col-12">
                    <label className="jea-form-label">Collection Headline</label>
                    <input
                      type="text"
                      className="jea-admin-input"
                      placeholder="e.g. Pure Brilliance, Sculpted to Perfection"
                      value={formData.heading}
                      onChange={(e) => setFormData({ ...formData, heading: e.target.value })}
                    />
                  </div>

                  <div className="col-12">
                    <label className="jea-form-label">Subtitle Description</label>
                    <textarea
                      rows={2}
                      className="jea-admin-input"
                      placeholder="Detailed monograph description for collection..."
                      value={formData.subtitle}
                      onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                    />
                  </div>

                  <div className="col-12">
                    <label className="jea-form-label">
                      Subcategories (Comma separated)
                    </label>
                    <input
                      type="text"
                      className="jea-admin-input"
                      placeholder="Rings, Collieres, Earrings, High Parure Sets"
                      value={formData.subCategories}
                      onChange={(e) => setFormData({ ...formData, subCategories: e.target.value })}
                    />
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
                  <span>{isSubmitting ? 'Saving...' : isEditing ? 'Update Category' : 'Create Category'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

