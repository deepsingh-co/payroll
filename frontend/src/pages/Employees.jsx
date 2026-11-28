import { useState, useEffect } from 'react';
import { Plus, Search, Trash2, X, Users } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function Employees() {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin';
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // New Employee Form
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    user_role: 'employee',
    name: '',
    role: '',
    department: '',
    salary: '',
    bank_account_number: '',
    bank_ifsc: '',
    bank_name: ''
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await api.get('/employees/');
      setEmployees(response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/employees/', {
        ...formData,
        salary: parseFloat(formData.salary)
      });
      setShowModal(false);
      setFormData({ email: '', password: '', user_role: 'employee', name: '', role: '', department: '', salary: '', bank_account_number: '', bank_ifsc: '', bank_name: '' });
      fetchEmployees();
    } catch (error) {
      console.error('Error adding employee:', error);
      alert(error.response?.data?.error || 'Failed to add employee');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this employee? This will also delete their user account.')) return;

    try {
      await api.delete(`/employees/${id}`);
      setEmployees(employees.filter(emp => emp.id !== id));
    } catch (error) {
      console.error('Error deleting employee:', error);
      alert(error.response?.data?.error || 'Failed to delete employee');
    }
  };

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-eyebrow"><Users size={13} /> People directory</div>
          <h1 className="page-title">Employees</h1>
          <p className="page-subtitle">Manage your workforce, roles and compensation details.</p>
        </div>

        <div className="page-actions">
          <button className="btn" onClick={() => setShowModal(true)}>
            <Plus size={17} /> Add employee
          </button>
        </div>
      </div>

      <div className="table-container">
        <div className="toolbar">
          <div className="search-field">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search by name or department…"
              className="form-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <span className="status-pill">{filteredEmployees.length} employee{filteredEmployees.length !== 1 ? 's' : ''}</span>
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Role</th>
              <th>Department</th>
              <th>Status</th>
              <th>Salary</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6"><div className="empty-state"><div className="spinner" /><p>Loading employees…</p></div></td></tr>
            ) : filteredEmployees.length === 0 ? (
              <tr><td colSpan="6"><div className="empty-state"><Users size={32} /><h3>No employees found</h3><p>Try a different search or add your first employee.</p></div></td></tr>
            ) : (
              filteredEmployees.map((emp) => (
                <tr key={emp.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <div className="avatar avatar-sm">{emp.name?.charAt(0)?.toUpperCase()}</div>
                      <div>
                        <div className="cell-title">{emp.name}</div>
                        <div className="cell-sub">ID: {emp.id}</div>
                      </div>
                    </div>
                  </td>
                  <td>{emp.role}</td>
                  <td>{emp.department}</td>
                  <td>
                    <span className={`badge ${emp.status === 'active' ? 'active' : 'inactive'}`}>
                      {emp.status}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600 }}>₹{emp.salary?.toLocaleString('en-IN')}<span className="text-faint" style={{ fontWeight: 400 }}>/yr</span></td>
                  <td style={{ textAlign: 'right' }}>
                    {isAdmin && (
                      <div className="table-actions">
                        <button
                          onClick={() => handleDelete(emp.id)}
                          className="icon-btn danger"
                          title="Delete employee"
                          aria-label={`Delete ${emp.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal-card" style={{ maxWidth: '540px' }}>
            <div className="modal-header">
              <h2 className="modal-title"><Plus size={19} /> Add new employee</h2>
              <button className="modal-close" onClick={() => setShowModal(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Email address</label>
                  <input required type="email" className="form-input" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input required type="password" className="form-input" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>System role</label>
                  <select className="form-input" value={formData.user_role} onChange={e => setFormData({...formData, user_role: e.target.value})}>
                    <option value="employee">Employee</option>
                    <option value="admin">Manager / Admin</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Full name</label>
                  <input required type="text" className="form-input" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Job title</label>
                  <input required type="text" className="form-input" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <input required type="text" className="form-input" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} />
                </div>
              </div>

              <div className="form-group">
                <label>Annual salary (₹)</label>
                <input required type="number" className="form-input" value={formData.salary} onChange={e => setFormData({...formData, salary: e.target.value})} />
              </div>

              <div className="divider" />
              <h3 className="section-title" style={{ fontSize: '0.92rem' }}>Bank details</h3>

              <div className="form-group">
                <label>Bank name</label>
                <input type="text" className="form-input" value={formData.bank_name} onChange={e => setFormData({...formData, bank_name: e.target.value})} />
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Account number</label>
                  <input type="text" className="form-input" value={formData.bank_account_number} onChange={e => setFormData({...formData, bank_account_number: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>IFSC code</label>
                  <input type="text" className="form-input" value={formData.bank_ifsc} onChange={e => setFormData({...formData, bank_ifsc: e.target.value})} />
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save employee</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
