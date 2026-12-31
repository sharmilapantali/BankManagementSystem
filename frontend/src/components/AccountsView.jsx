import React, { useState } from 'react';
import { Search, Plus, Edit2, Trash2, Landmark, FileText, ArrowLeft, RefreshCw, Activity } from 'lucide-react';

export default function AccountsView({ 
  accounts, 
  customers, 
  onCreateAccount, 
  onUpdateAccount, 
  isAdmin,
  onDeleteAccount,
  onFetchTransactions,
  preselectedCustomer = null,
  onClearPreselectedCustomer = () => {}
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpeningAccount, setIsOpeningAccount] = useState(preselectedCustomer !== null);
  const [editingAccount, setEditingAccount] = useState(null);
  const [viewingHistoryAccount, setViewingHistoryAccount] = useState(null);
  const [accountTransactions, setAccountTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);

  // Form States
  const [formCustomerId, setFormCustomerId] = useState(preselectedCustomer ? preselectedCustomer.id : '');
  const [formAccountType, setFormAccountType] = useState('SAVINGS');
  const [formBalance, setFormBalance] = useState('');
  const [formAccountStatus, setFormAccountStatus] = useState('ACTIVE');
  const [validationErrors, setValidationErrors] = useState({});

  React.useEffect(() => {
    if (preselectedCustomer) {
      setFormCustomerId(preselectedCustomer.id);
    } else {
      setFormCustomerId('');
    }
  }, [preselectedCustomer]);

  React.useEffect(() => {
    if (preselectedCustomer !== null) {
      setIsOpeningAccount(true);
    }
  }, [preselectedCustomer]);

  // Filter accounts
  const filteredAccounts = accounts.filter(acc => {
    const accNum = acc.accountNumber || '';
    const custName = (acc.customer && acc.customer.name) || '';
    return accNum.toLowerCase().includes(searchTerm.toLowerCase()) || 
           custName.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const validateForm = () => {
    const errors = {};
    if (!editingAccount && !formCustomerId) errors.customerId = 'Customer is required';
    if (!editingAccount) {
      if (!formBalance) {
        errors.balance = 'Initial balance is required';
      } else if (isNaN(formBalance) || parseFloat(formBalance) < 0) {
        errors.balance = 'Initial balance must be a non-negative number';
      }
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleOpenCreate = () => {
    setFormCustomerId(preselectedCustomer ? preselectedCustomer.id : '');
    setFormAccountType('SAVINGS');
    setFormBalance('');
    setValidationErrors({});
    setIsOpeningAccount(true);
  };

  const handleOpenEdit = (acc, e) => {
    e.stopPropagation();
    setFormAccountType(acc.accountType);
    setFormAccountStatus(acc.status);
    setValidationErrors({});
    setEditingAccount(acc);
  };

  const handleOpenHistory = async (acc, e) => {
    e.stopPropagation();
    setViewingHistoryAccount(acc);
    setLoadingTransactions(true);
    try {
      const data = await onFetchTransactions(acc.accountNumber);
      setAccountTransactions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingTransactions(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (editingAccount) {
      onUpdateAccount(editingAccount.id, {
        accountType: formAccountType,
        status: formAccountStatus,
        balance: editingAccount.balance
      });
      setEditingAccount(null);
    } else {
      onCreateAccount(formCustomerId, {
        accountType: formAccountType,
        balance: parseFloat(formBalance)
      });
      setIsOpeningAccount(false);
      onClearPreselectedCustomer();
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

  // Rendering Transaction History
  if (viewingHistoryAccount) {
    return (
      <div className="fade-in">
        <button className="btn btn-secondary btn-sm" style={{ marginBottom: '20px' }} onClick={() => setViewingHistoryAccount(null)}>
          <ArrowLeft size={16} /> Back to Accounts
        </button>

        <div className="glass-panel">
          <div className="panel-header">
            <span className="panel-title">
              <Activity size={20} style={{ color: 'var(--primary)' }} />
              <span>Transaction Timeline: <code>{viewingHistoryAccount.accountNumber}</code></span>
            </span>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Cardholder: <strong style={{ color: 'var(--text-primary)' }}>{viewingHistoryAccount.customer?.name}</strong>
            </div>
          </div>

          {loadingTransactions ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <RefreshCw className="animate-spin" size={24} style={{ color: 'var(--primary)' }} />
              <div style={{ marginTop: '12px', color: 'var(--text-muted)' }}>Decrypting ledger transaction records...</div>
            </div>
          ) : accountTransactions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No transaction history recorded for this credit index.
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Transaction ID</th>
                    <th>Type</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {accountTransactions.map(tx => (
                    <tr key={tx.id}>
                      <td>{tx.timestamp ? new Date(tx.timestamp).toLocaleString() : 'N/A'}</td>
                      <td>#{tx.id}</td>
                      <td>
                        <span className={`badge ${
                          tx.transactionType === 'DEPOSIT' 
                            ? 'badge-success' 
                            : tx.transactionType === 'WITHDRAW' 
                              ? 'badge-danger' 
                              : 'badge-primary'
                        }`}>
                          {tx.transactionType}
                        </span>
                      </td>
                      <td style={{ 
                        fontWeight: 800, 
                        color: tx.transactionType === 'DEPOSIT' ? 'var(--success)' : 'var(--text-primary)' 
                      }}>
                        {tx.transactionType === 'DEPOSIT' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Rendering Create/Edit Forms
  if (isOpeningAccount || editingAccount) {
    return (
      <div className="glass-panel scale-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div className="panel-header">
          <span className="panel-title">
            <Landmark size={20} style={{ color: 'var(--primary)' }} />
            <span>{editingAccount ? `Modify Status: ${editingAccount.accountNumber}` : 'Deploy New Credit Line'}</span>
          </span>
          <button className="btn btn-secondary btn-sm" onClick={() => { setIsOpeningAccount(false); setEditingAccount(null); onClearPreselectedCustomer(); }}>
            Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {!editingAccount && (
            <div className="form-group">
              <label className="form-label">Associate Customer Profile</label>
              {preselectedCustomer ? (
                <div className="form-control" style={{ backgroundColor: 'var(--bg-secondary)', fontWeight: 700, borderLeft: '4px solid var(--primary)' }}>
                  {preselectedCustomer.name} (ID: #{preselectedCustomer.id})
                </div>
              ) : (
                <select 
                  className="form-control" 
                  value={formCustomerId} 
                  onChange={e => setFormCustomerId(e.target.value)}
                >
                  <option value="">Select a Customer...</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} (ID: #{c.id})</option>
                  ))}
                </select>
              )}
              {validationErrors.customerId && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'block', fontWeight: 600 }}>{validationErrors.customerId}</span>}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Asset Classification (Account Type)</label>
            <select 
              className="form-control" 
              value={formAccountType} 
              onChange={e => setFormAccountType(e.target.value)}
            >
              <option value="SAVINGS">Savings Account (Cosmic Purple)</option>
              <option value="CURRENT">Current Account (Teal Green)</option>
              <option value="FIXED_DEPOSIT">Fixed Deposit (Obsidian Gold)</option>
            </select>
          </div>

          {editingAccount ? (
            <div className="form-group">
              <label className="form-label">Regulatory Status</label>
              <select 
                className="form-control" 
                value={formAccountStatus} 
                onChange={e => setFormAccountStatus(e.target.value)}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          ) : (
            <div className="form-group">
              <label className="form-label">Initial Seed Deposit (₹)</label>
              <input 
                type="number" 
                step="0.01"
                className="form-control" 
                value={formBalance} 
                onChange={e => setFormBalance(e.target.value)} 
                placeholder="e.g. 500.00"
              />
              {validationErrors.balance && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'block', fontWeight: 600 }}>{validationErrors.balance}</span>}
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => { setIsOpeningAccount(false); setEditingAccount(null); onClearPreselectedCustomer(); }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingAccount ? 'Commit Status Update' : 'Generate Credit Line'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // Rendering Accounts Grid/List
  return (
    <div className="fade-in">
      <div className="actions-bar">
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            className="form-control" 
            placeholder="Search by card index or owner name..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" onClick={handleOpenCreate}>
          <Plus size={18} /> Open New Account
        </button>
      </div>

      {filteredAccounts.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          No bank accounts matching "{searchTerm}" could be retrieved.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '28px' }}>
          {filteredAccounts.map(acc => {
            const accType = acc.accountType?.toLowerCase() || 'savings';
            return (
              <div 
                key={acc.id} 
                style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
              >
                {/* Virtual Credit Card container */}
                <div 
                  className={`credit-card ${accType}`}
                  onClick={(e) => handleOpenHistory(acc, e)}
                  title="Click to view transaction timeline"
                >
                  <div className="card-decal-shimmer"></div>
                  
                  <div className="card-top">
                    <span className="card-bank-name">Aura Bank</span>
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
                      <div className="card-owner-lbl">Holder Profile</div>
                      <div className="card-owner-name">{acc.customer ? acc.customer.name : 'Unknown Owner'}</div>
                    </div>
                  </div>
                </div>

                {/* Card Action Menu under each card */}
                <div className="card-overlay-actions">
                  <button className="btn btn-secondary btn-sm" title="View Transaction History" onClick={(e) => handleOpenHistory(acc, e)}>
                    <FileText size={14} /> History
                  </button>
                  {isAdmin && <>
                  <button className="btn btn-secondary btn-sm" title="Change Status" onClick={(e) => handleOpenEdit(acc, e)}>
                    <Edit2 size={14} /> Edit
                  </button>
                  <button className="btn btn-secondary btn-sm btn-danger" style={{ color: 'white' }} title="Delete Account" onClick={() => onDeleteAccount(acc.id)}>
                    <Trash2 size={14} />
                  </button>
                  </>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
