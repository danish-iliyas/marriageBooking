import { useState, useEffect } from 'react';
import API from '../api/axios';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';
import {
  Plus,
  Pencil,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Search,
  AlertTriangle,
} from 'lucide-react';

const emptyForm = { name: '', state: '', image: '', isPopular: false };

export default function Cities() {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal state
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchCities();
  }, []);

  const fetchCities = async () => {
    try {
      const res = await API.get('/admin/cities');
      setCities(res.data.cities || []);
    } catch (err) {
      toast.error('Failed to load cities');
    } finally {
      setLoading(false);
    }
  };

  // Open modal for create
  const handleAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  // Open modal for edit
  const handleEdit = (city) => {
    setEditing(city);
    setForm({
      name: city.name,
      state: city.state,
      image: city.image || '',
      isPopular: city.isPopular || false,
    });
    setShowForm(true);
  };

  // Save (create or update)
  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.state.trim()) {
      toast.error('Name and state are required');
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await API.put(`/admin/cities/${editing._id}`, form);
        toast.success('City updated');
      } else {
        await API.post('/admin/cities', form);
        toast.success('City created');
      }
      setShowForm(false);
      fetchCities();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  // Toggle status
  const handleToggle = async (city) => {
    try {
      await API.patch(`/admin/cities/${city._id}/status`);
      toast.success(`City ${city.isActive ? 'deactivated' : 'activated'}`);
      fetchCities();
    } catch (err) {
      toast.error('Failed to toggle status');
    }
  };

  // Delete
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.delete(`/admin/cities/${deleteTarget._id}`);
      toast.success('City deleted');
      setDeleteTarget(null);
      fetchCities();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  // Filter cities by search
  const filtered = cities.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.state.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
        <span className="loading-text">Loading cities...</span>
      </div>
    );
  }

  return (
    <div>
      {/* Page header */}
      <div className="page-header">
        <div>
          <h2 className="page-header__title">Cities</h2>
          <p className="page-header__subtitle">{cities.length} total cities</p>
        </div>
        <button id="add-city-btn" className="btn btn--primary" onClick={handleAdd}>
          <Plus size={18} /> Add City
        </button>
      </div>

      {/* Table card */}
      <div className="card">
        <div className="card__header">
          <span className="card__title">All Cities</span>
          <div className="search-bar">
            <Search size={16} className="search-bar__icon" />
            <input
              id="city-search"
              className="search-bar__input"
              type="text"
              placeholder="Search cities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Image</th>
                <th>City Name</th>
                <th>State</th>
                <th>Popular</th>
                <th>Halls</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="table__empty">
                    {search ? 'No cities match your search' : 'No cities added yet'}
                  </td>
                </tr>
              ) : (
                filtered.map((city, idx) => (
                  <tr key={city._id}>
                    <td>{idx + 1}</td>
                    <td>
                      {city.image ? (
                        <img
                          src={city.image}
                          alt={city.name}
                          className="table__cell-img"
                        />
                      ) : (
                        <div
                          className="table__cell-img"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'var(--text-light)',
                            fontSize: '11px',
                          }}
                        >
                          N/A
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="table__cell-name">{city.name}</span>
                    </td>
                    <td>{city.state}</td>
                    <td>
                      <span className={`badge badge--${city.isPopular ? 'yes' : 'no'}`}>
                        {city.isPopular ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td>{city.hallCount ?? 0}</td>
                    <td>
                      <StatusBadge status={city.isActive ? 'active' : 'inactive'} />
                    </td>
                    <td>
                      <div className="actions">
                        <button
                          className="actions__btn actions__btn--edit"
                          title="Edit"
                          onClick={() => handleEdit(city)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="actions__btn actions__btn--toggle"
                          title={city.isActive ? 'Deactivate' : 'Activate'}
                          onClick={() => handleToggle(city)}
                        >
                          {city.isActive ? (
                            <ToggleRight size={15} />
                          ) : (
                            <ToggleLeft size={15} />
                          )}
                        </button>
                        <button
                          className="actions__btn actions__btn--delete"
                          title="Delete"
                          onClick={() => setDeleteTarget(city)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title={editing ? 'Edit City' : 'Add New City'}
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button
              id="save-city-btn"
              className="btn btn--primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Saving...' : editing ? 'Update City' : 'Add City'}
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label form-label--required">City Name</label>
          <input
            id="city-name"
            className="form-input"
            type="text"
            placeholder="e.g. Ballia"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            autoFocus
          />
        </div>

        <div className="form-group">
          <label className="form-label form-label--required">State</label>
          <input
            id="city-state"
            className="form-input"
            type="text"
            placeholder="e.g. Uttar Pradesh"
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Image URL</label>
          <input
            id="city-image"
            className="form-input"
            type="url"
            placeholder="https://example.com/city.jpg"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
          />
        </div>

        <label className="form-checkbox">
          <input
            id="city-popular"
            type="checkbox"
            checked={form.isPopular}
            onChange={(e) => setForm({ ...form, isPopular: e.target.checked })}
          />
          Mark as Popular City
        </label>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete City"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </button>
            <button
              id="confirm-delete-city"
              className="btn btn--danger"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Yes, Delete'}
            </button>
          </>
        }
      >
        <div className="confirm">
          <div className="confirm__icon">
            <AlertTriangle size={28} />
          </div>
          <h3 className="confirm__title">Are you sure?</h3>
          <p className="confirm__text">
            This will permanently delete <strong>{deleteTarget?.name}</strong>.
            This action cannot be undone.
          </p>
        </div>
      </Modal>
    </div>
  );
}
