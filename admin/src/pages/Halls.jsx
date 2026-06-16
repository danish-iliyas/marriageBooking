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

const emptyForm = {
  city: '',
  name: '',
  address: '',
  lat: '',
  lng: '',
  phone: '',
  email: '',
  description: '',
  capacity: '',
  hallRent: '',
  discount: '',
  advancePercent: '20',
  securityDeposit: '',
  hasAC: false,
  hasParking: false,
  hasGenerator: false,
  hasRooms: false,
  hasSecurity: false,
  hasWheelchairAccess: false,
  isIndoor: true,
  isOutdoor: false,
};

const facilityFields = [
  { key: 'hasAC', label: 'AC' },
  { key: 'hasParking', label: 'Parking' },
  { key: 'hasGenerator', label: 'Generator' },
  { key: 'hasRooms', label: 'Rooms' },
  { key: 'hasSecurity', label: 'Security' },
  { key: 'hasWheelchairAccess', label: 'Wheelchair' },
  { key: 'isIndoor', label: 'Indoor' },
  { key: 'isOutdoor', label: 'Outdoor' },
];

export default function Halls() {
  const [halls, setHalls] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCity, setFilterCity] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Modal
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // Delete
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [hallsRes, citiesRes] = await Promise.all([
        API.get('/admin/halls?limit=1000'),
        API.get('/admin/cities'),
      ]);
      setHalls(hallsRes.data.halls || []);
      setCities(citiesRes.data.cities || []);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const handleEdit = (hall) => {
    setEditing(hall);
    setForm({
      city: hall.city?._id || hall.city || '',
      name: hall.name || '',
      address: hall.address || '',
      lat: hall.lat || '',
      lng: hall.lng || '',
      phone: hall.phone || '',
      email: hall.email || '',
      description: hall.description || '',
      capacity: hall.capacity || '',
      hallRent: hall.hallRent || '',
      discount: hall.discount || '',
      advancePercent: hall.advancePercent ?? 20,
      securityDeposit: hall.securityDeposit || '',
      hasAC: hall.hasAC || false,
      hasParking: hall.hasParking || false,
      hasGenerator: hall.hasGenerator || false,
      hasRooms: hall.hasRooms || false,
      hasSecurity: hall.hasSecurity || false,
      hasWheelchairAccess: hall.hasWheelchairAccess || false,
      isIndoor: hall.isIndoor ?? true,
      isOutdoor: hall.isOutdoor || false,
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!form.city || !form.name.trim() || !form.address.trim() || !form.capacity || !form.hallRent) {
      toast.error('Please fill all required fields');
      return;
    }

    const payload = {
      ...form,
      capacity: Number(form.capacity),
      hallRent: Number(form.hallRent),
      discount: Number(form.discount) || 0,
      advancePercent: Number(form.advancePercent) || 20,
      securityDeposit: Number(form.securityDeposit) || 0,
      lat: form.lat ? Number(form.lat) : undefined,
      lng: form.lng ? Number(form.lng) : undefined,
    };

    setSaving(true);
    try {
      if (editing) {
        await API.put(`/admin/halls/${editing._id}`, payload);
        toast.success('Hall updated');
      } else {
        await API.post('/admin/halls', payload);
        toast.success('Hall created');
      }
      setShowForm(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (hall) => {
    try {
      await API.patch(`/admin/halls/${hall._id}/status`);
      toast.success(`Hall status changed`);
      fetchData();
    } catch (err) {
      toast.error('Failed to toggle status');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.delete(`/admin/halls/${deleteTarget._id}`);
      toast.success('Hall deleted');
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  const updateForm = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // Filters
  const filtered = halls.filter((h) => {
    const matchSearch =
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.address.toLowerCase().includes(search.toLowerCase());
    const matchCity = !filterCity || (h.city?._id || h.city) === filterCity;
    const matchStatus = !filterStatus || h.status === filterStatus;
    return matchSearch && matchCity && matchStatus;
  });

  const formatCurrency = (n) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
        <span className="loading-text">Loading halls...</span>
      </div>
    );
  }

  return (
    <div>
      {/* Page header */}
      <div className="page-header">
        <div>
          <h2 className="page-header__title">Halls</h2>
          <p className="page-header__subtitle">{halls.length} total halls</p>
        </div>
        <button id="add-hall-btn" className="btn btn--primary" onClick={handleAdd}>
          <Plus size={18} /> Add Hall
        </button>
      </div>

      {/* Table card */}
      <div className="card">
        <div className="card__header">
          <div className="filters">
            <div className="search-bar">
              <Search size={16} className="search-bar__icon" />
              <input
                id="hall-search"
                className="search-bar__input"
                type="text"
                placeholder="Search halls..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              id="hall-filter-city"
              className="filters__select"
              value={filterCity}
              onChange={(e) => setFilterCity(e.target.value)}
            >
              <option value="">All Cities</option>
              {cities.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              id="hall-filter-status"
              className="filters__select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Hall Name</th>
                <th>City</th>
                <th>Capacity</th>
                <th>Rent</th>
                <th>AC</th>
                <th>Parking</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="table__empty">
                    {search || filterCity || filterStatus
                      ? 'No halls match your filters'
                      : 'No halls added yet'}
                  </td>
                </tr>
              ) : (
                filtered.map((hall, idx) => (
                  <tr key={hall._id}>
                    <td>{idx + 1}</td>
                    <td>
                      <div className="table__cell-name">{hall.name}</div>
                      <div className="table__cell-sub truncate">{hall.address}</div>
                    </td>
                    <td>{hall.city?.name || '—'}</td>
                    <td>{hall.capacity?.toLocaleString()}</td>
                    <td>
                      <span className="table__cell-name">
                        {formatCurrency(hall.hallRent)}
                      </span>
                      {hall.discount > 0 && (
                        <div className="table__cell-sub" style={{ color: 'var(--success)' }}>
                          {hall.discount}% off
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={`badge badge--${hall.hasAC ? 'yes' : 'no'}`}>
                        {hall.hasAC ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge--${hall.hasParking ? 'yes' : 'no'}`}>
                        {hall.hasParking ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={hall.status} />
                    </td>
                    <td>
                      <div className="actions">
                        <button
                          className="actions__btn actions__btn--edit"
                          title="Edit"
                          onClick={() => handleEdit(hall)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="actions__btn actions__btn--toggle"
                          title="Toggle status"
                          onClick={() => handleToggle(hall)}
                        >
                          {hall.status === 'active' ? (
                            <ToggleRight size={15} />
                          ) : (
                            <ToggleLeft size={15} />
                          )}
                        </button>
                        <button
                          className="actions__btn actions__btn--delete"
                          title="Delete"
                          onClick={() => setDeleteTarget(hall)}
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
        title={editing ? 'Edit Hall' : 'Add New Hall'}
        wide
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button
              id="save-hall-btn"
              className="btn btn--primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Saving...' : editing ? 'Update Hall' : 'Add Hall'}
            </button>
          </>
        }
      >
        {/* Basic Info */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label form-label--required">Hall Name</label>
            <input
              id="hall-name"
              className="form-input"
              type="text"
              placeholder="e.g. Royal Marriage Hall"
              value={form.name}
              onChange={(e) => updateForm('name', e.target.value)}
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label form-label--required">City</label>
            <select
              id="hall-city"
              className="form-select"
              value={form.city}
              onChange={(e) => updateForm('city', e.target.value)}
            >
              <option value="">Select City</option>
              {cities.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}, {c.state}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label form-label--required">Address</label>
          <input
            id="hall-address"
            className="form-input"
            type="text"
            placeholder="Full address"
            value={form.address}
            onChange={(e) => updateForm('address', e.target.value)}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input
              id="hall-phone"
              className="form-input"
              type="tel"
              placeholder="Contact number"
              value={form.phone}
              onChange={(e) => updateForm('phone', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              id="hall-email"
              className="form-input"
              type="email"
              placeholder="hall@example.com"
              value={form.email}
              onChange={(e) => updateForm('email', e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            id="hall-description"
            className="form-textarea"
            placeholder="Brief description of the hall..."
            value={form.description}
            onChange={(e) => updateForm('description', e.target.value)}
          />
        </div>

        {/* Pricing */}
        <div className="form-section">
          <h4 className="form-section__title">Pricing & Capacity</h4>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label form-label--required">Capacity (guests)</label>
              <input
                id="hall-capacity"
                className="form-input"
                type="number"
                placeholder="e.g. 500"
                value={form.capacity}
                onChange={(e) => updateForm('capacity', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label form-label--required">Hall Rent (₹)</label>
              <input
                id="hall-rent"
                className="form-input"
                type="number"
                placeholder="e.g. 50000"
                value={form.hallRent}
                onChange={(e) => updateForm('hallRent', e.target.value)}
              />
            </div>
          </div>
          <div className="form-row mt-3">
            <div className="form-group">
              <label className="form-label">Discount (%)</label>
              <input
                id="hall-discount"
                className="form-input"
                type="number"
                placeholder="0"
                min="0"
                max="100"
                value={form.discount}
                onChange={(e) => updateForm('discount', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Advance (%)</label>
              <input
                id="hall-advance"
                className="form-input"
                type="number"
                placeholder="20"
                value={form.advancePercent}
                onChange={(e) => updateForm('advancePercent', e.target.value)}
              />
            </div>
          </div>
          <div className="form-row mt-3">
            <div className="form-group">
              <label className="form-label">Security Deposit (₹)</label>
              <input
                id="hall-deposit"
                className="form-input"
                type="number"
                placeholder="0"
                value={form.securityDeposit}
                onChange={(e) => updateForm('securityDeposit', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="form-section">
          <h4 className="form-section__title">Location (Optional)</h4>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Latitude</label>
              <input
                id="hall-lat"
                className="form-input"
                type="number"
                step="any"
                placeholder="25.7607"
                value={form.lat}
                onChange={(e) => updateForm('lat', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Longitude</label>
              <input
                id="hall-lng"
                className="form-input"
                type="number"
                step="any"
                placeholder="84.6004"
                value={form.lng}
                onChange={(e) => updateForm('lng', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Facilities */}
        <div className="form-section">
          <h4 className="form-section__title">Facilities</h4>
          <div className="form-grid-3">
            {facilityFields.map((f) => (
              <label key={f.key} className="form-checkbox">
                <input
                  type="checkbox"
                  checked={form[f.key]}
                  onChange={(e) => updateForm(f.key, e.target.checked)}
                />
                {f.label}
              </label>
            ))}
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Hall"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </button>
            <button
              id="confirm-delete-hall"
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
            This will permanently delete <strong>{deleteTarget?.name}</strong> and all its
            images. This action cannot be undone.
          </p>
        </div>
      </Modal>
    </div>
  );
}
