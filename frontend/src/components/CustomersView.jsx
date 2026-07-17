import React, { useState } from 'react';
import { Search, UserPlus, Eye, Edit2, Trash2, Mail, Phone, MapPin, ArrowLeft, Plus, Landmark, Contact } from 'lucide-react';

export default function CustomersView({ 
  customers, 
  accounts,
  onCreateCustomer, 
  onUpdateCustomer, 
  onDeleteCustomer,
  onOpenAccountDirect
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  
  // Form States
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  // Filter customers
  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phoneNumber.includes(searchTerm)
  );

  // Find accounts owned by selected customer
  const customerAccounts = accounts.filter(acc => 
    selectedCustomerId && acc.customer && acc.customer.id === selectedCustomerId
  );

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

  // Validate form
  const validateForm = () => {
    const errors = {};
    if (!formName.trim()) errors.name = 'Name is required';
    if (!formEmail.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formEmail)) {
      errors.email = 'Invalid email address';
    }
    if (!formPhone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!/^[0-9]{10}$/.test(formPhone)) {
      errors.phone = 'Phone number must be exactly 10 digits';
    }
    if (!formPassword.trim()) {
      errors.password = 'Password is required';
    } else if (formPassword.length < 4) {
      errors.password = 'Password must be at least 4 characters';
    }
    if (!formAddress.trim()) errors.address = 'Address is required';
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleOpenCreate = () => {
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormPassword('');
    setFormAddress('');
    setValidationErrors({});
    setIsCreating(true);
  };

  const handleOpenEdit = (customer, e) => {
    e.stopPropagation();
    setFormName(customer.name);
    setFormEmail(customer.email);
    setFormPhone(customer.phoneNumber);
    setFormPassword(customer.password || '');
    setFormAddress(customer.address);
    setValidationErrors({});
    setEditingCustomer(customer);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      name: formName,
      email: formEmail,
      phoneNumber: formPhone,
      password: formPassword,
      address: formAddress
    };

    if (editingCustomer) {
      onUpdateCustomer(editingCustomer.id, payload);
      setEditingCustomer(null);
    } else {
      onCreateCustomer(payload);
      setIsCreating(false);
    }
  };

  const formatCurrency = (amount) => {
    const val = parseFloat(amount);
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(isNaN(val) ? 0 : val);
  };

  const formatCardNumber = (accNo) => {
    if (!accNo) return '•••• •••• •••• ••••';
    const clean = accNo.replace(/[^A-Z0-9]/ig, '');
    const last4 = clean.slice(-4);
    return `ACC4 ${clean.slice(3, 7)} ${clean.slice(7, 11)} ${last4}`;
  };

  // Profile gradient styles
  const folderColors = [
    'linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)',
    'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)',
    'linear-gradient(135deg, #34d399 0%, #059669 100%)',
    'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)',
    'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)'
  ];

  // Rendering Detail View
  if (selectedCustomer) {
    return (
      <div className="fade-in">
        <button className="btn btn-secondary btn-sm" style={{ marginBottom: '20px' }} onClick={() => setSelectedCustomerId(null)}>
          <ArrowLeft size={16} /> Back to Customers
        </button>

        <div className="glass-panel">
          <div className="profile-grid">
            <div className="profile-card">
              <div className="profile-avatar-large">
                {selectedCustomer.name.charAt(0).toUpperCase()}
              </div>
              <div className="profile-details">
                <span className="profile-name">{selectedCustomer.name}</span>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>Customer Index: #{selectedCustomer.id}</span>
                
                <div className="profile-info-row">
                  <div className="profile-info-item">
                    <span className="profile-info-label"><Mail size={12} style={{ marginRight: '4px', verticalAlign: 'text-bottom' }} /> Email Address</span>
                    <span className="profile-info-value">{selectedCustomer.email}</span>
                  </div>
                  <div className="profile-info-item">
                    <span className="profile-info-label"><Phone size={12} style={{ marginRight: '4px', verticalAlign: 'text-bottom' }} /> Phone Number</span>
                    <span className="profile-info-value">{selectedCustomer.phoneNumber}</span>
                  </div>
                </div>

                <div className="profile-info-row" style={{ marginTop: '16px' }}>
                  <div className="profile-info-item">
                    <span className="profile-info-label"><MapPin size={12} style={{ marginRight: '4px', verticalAlign: 'text-bottom' }} /> Physical Address</span>
                    <span className="profile-info-value">{selectedCustomer.address}</span>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-end', gap: '10px' }}>
              <button className="btn btn-primary btn-sm" style={{ width: '150px' }} onClick={() => onOpenAccountDirect(selectedCustomer)}>
                <Plus size={16} /> Open Account
              </button>
              <button className="btn btn-secondary btn-sm" style={{ width: '150px' }} onClick={(e) => handleOpenEdit(selectedCustomer, e)}>
                <Edit2 size={14} /> Edit Profile
              </button>
            </div>
          </div>
        </div>

        {/* Customer Accounts (Render as Virtual Credit Cards) */}
        <h3 style={{ fontSize: '16px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)', marginBottom: '16px' }}>
          Registered Security Accounts
        </h3>

        {customerAccounts.length === 0 ? (
          <div className="glass-panel" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
            No accounts registered under this customer folder yet. Click "Open Account" to issue one.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
            {customerAccounts.map(acc => {
              const accType = acc.accountType?.toLowerCase() || 'savings';
              return (
                <div 
                  className={`credit-card ${accType}`}
                  key={acc.id}
                  style={{ cursor: 'default' }}
                >
                  <div className="card-decal-shimmer"></div>
                  <div className="card-top">
                    <span className="card-bank-name">Zenith Vault</span>
                    <span className="badge" style={{ 
                      backgroundColor: acc.status === 'ACTIVE' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                      color: acc.status === 'ACTIVE' ? 'var(--success)' : 'var(--warning)',
                      fontSize: '9px'
                    }}>
                      {acc.status}
                    </span>
                  </div>

                  <div className="card-chip-container">
                    <div className="card-chip"></div>
                    <div className="card-wireless">
                      <div className="card-wireless-wave" style={{ height: '8px' }}></div>
                      <div className="card-wireless-wave" style={{ height: '12px' }}></div>
                      <div className="card-wireless-wave" style={{ height: '16px' }}></div>
                    </div>
                  </div>

                  <div className="card-number">
                    {formatCardNumber(acc.accountNumber)}
                  </div>

                  <div className="card-bottom">
                    <div>
                      <div className="card-owner-lbl">Classification</div>
                      <div className="card-owner-name">{acc.accountType}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Rendering Create/Edit Forms
  if (isCreating || editingCustomer) {
    return (
      <div className="glass-panel scale-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div className="panel-header">
          <span className="panel-title">
            <Contact size={20} style={{ color: 'var(--primary)' }} />
            <span>{editingCustomer ? `Modify Profile: ${editingCustomer.name}` : 'Register New Vault Customer'}</span>
          </span>
          <button className="btn btn-secondary btn-sm" onClick={() => { setIsCreating(false); setEditingCustomer(null); }}>
            Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Account Name</label>
            <input 
              type="text" 
              className="form-control" 
              value={formName} 
              onChange={e => setFormName(e.target.value)} 
              placeholder="e.g. John Doe"
            />
            {validationErrors.name && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'block', fontWeight: 600 }}>{validationErrors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Email Signature Address</label>
            <input 
              type="email" 
              className="form-control" 
              value={formEmail} 
              onChange={e => setFormEmail(e.target.value)} 
              placeholder="e.g. john.doe@example.com"
            />
            {validationErrors.email && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'block', fontWeight: 600 }}>{validationErrors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Phone Connection Number</label>
            <input 
              type="text" 
              className="form-control" 
              value={formPhone} 
              onChange={e => setFormPhone(e.target.value)} 
              placeholder="e.g. 9876543210"
            />
            {validationErrors.phone && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'block', fontWeight: 600 }}>{validationErrors.phone}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Security Passcode (Password)</label>
            <input 
              type="password" 
              className="form-control" 
              value={formPassword} 
              onChange={e => setFormPassword(e.target.value)} 
              placeholder="e.g. 123456"
            />
            {validationErrors.password && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'block', fontWeight: 600 }}>{validationErrors.password}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Residential Address Ledger</label>
            <textarea 
              rows="3"
              className="form-control" 
              value={formAddress} 
              onChange={e => setFormAddress(e.target.value)} 
              placeholder="e.g. 123 Main St, New York, NY"
              style={{ resize: 'vertical' }}
            />
            {validationErrors.address && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'block', fontWeight: 600 }}>{validationErrors.address}</span>}
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => { setIsCreating(false); setEditingCustomer(null); }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingCustomer ? 'Save Profile Changes' : 'Publish Customer Ledger'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // Rendering Customer Grid
  return (
    <div className="fade-in">
      <div className="actions-bar">
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            className="form-control" 
            placeholder="Search by profile name, email record, or phone..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" onClick={handleOpenCreate}>
          <UserPlus size={18} /> Register Customer
        </button>
      </div>

      {filteredCustomers.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          No registered customer accounts matching "{searchTerm}" could be loaded.
        </div>
      ) : (
        <div className="card-grid">
          {filteredCustomers.map((customer, index) => {
            const numAccounts = accounts.filter(a => a.customer && a.customer.id === customer.id).length;
            const folderGradient = folderColors[index % folderColors.length];
            
            return (
              <div 
                className="item-card" 
                key={customer.id} 
                onClick={() => setSelectedCustomerId(customer.id)}
                style={{ 
                  position: 'relative', 
                  overflow: 'hidden', 
                  borderTop: '3px solid rgba(124,58,237,0.1)'
                }}
              >
                <div className="item-card-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ 
                      width: '46px', 
                      height: '46px', 
                      borderRadius: '12px', 
                      background: folderGradient,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '18px',
                      color: 'white',
                      boxShadow: '0 4px 10px rgba(0, 0, 0, 0.2)'
                    }}>
                      {customer.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="item-card-title" style={{ fontSize: '16px' }}>{customer.name}</h3>
                      <span className="item-card-subtitle">ID Reference: #{customer.id}</span>
                    </div>
                  </div>
                  <span className="badge badge-primary" style={{ padding: '4px 10px' }}>
                    {numAccounts} {numAccounts === 1 ? 'Card' : 'Cards'}
                  </span>
                </div>

                <div className="item-card-body" style={{ borderTop: '1px solid var(--border)', paddingTop: '16px', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    <Mail size={14} style={{ color: 'var(--text-muted)' }} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{customer.email}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    <Phone size={14} style={{ color: 'var(--text-muted)' }} />
                    <span>{customer.phoneNumber}</span>
                  </div>
                </div>

                <div className="item-card-footer" style={{ marginTop: '8px' }} onClick={e => e.stopPropagation()}>
                  <button className="btn btn-secondary btn-sm" title="View details" onClick={() => setSelectedCustomerId(customer.id)}>
                    <Eye size={14} /> View Files
                  </button>
                  <button className="btn btn-secondary btn-sm" title="Edit Profile" onClick={(e) => handleOpenEdit(customer, e)}>
                    <Edit2 size={14} /> Edit
                  </button>
                  <button className="btn btn-secondary btn-sm btn-danger" style={{ color: 'white' }} title="Delete Customer" onClick={() => onDeleteCustomer(customer.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
