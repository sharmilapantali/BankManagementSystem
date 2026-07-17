import React, { useState } from 'react';
import { PlusCircle, MinusCircle, Send, Search, RefreshCw, FileText, Landmark, User, DollarSign, ArrowRight } from 'lucide-react';

export default function TransactionsView({ 
  accounts, 
  onDeposit, 
  onWithdraw, 
  onTransfer,
  onFetchTransactions,
  initialActiveTab = 'deposit'
}) {
  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const [loading, setLoading] = useState(false);

  // Form States - Deposit/Withdraw
  const [dwAccountNo, setDwAccountNo] = useState('');
  const [dwAmount, setDwAmount] = useState('');

  // Form States - Transfer
  const [transferFrom, setTransferFrom] = useState('');
  const [transferTo, setTransferTo] = useState('');
  const [transferAmount, setTransferAmount] = useState('');

  // Form States - History Lookup
  const [lookupAccountNo, setLookupAccountNo] = useState('');
  const [historyLogs, setHistoryLogs] = useState([]);
  const [searchedAccount, setSearchedAccount] = useState(null);

  // Error States
  const [errors, setErrors] = useState({});

  const formatCurrency = (amount) => {
    const val = parseFloat(amount);
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(isNaN(val) ? 0 : val);
  };

  // Live account objects from selections
  const selectedDwAcc = accounts.find(a => a.accountNumber === dwAccountNo);
  const selectedFromAcc = accounts.find(a => a.accountNumber === transferFrom);
  const selectedToAcc = accounts.find(a => a.accountNumber === transferTo);

  const validateDwForm = () => {
    const errs = {};
    if (!dwAccountNo) errs.account = 'Please select an account';
    if (!dwAmount) {
      errs.amount = 'Please enter an amount';
    } else if (isNaN(dwAmount) || parseFloat(dwAmount) <= 0) {
      errs.amount = 'Amount must be greater than zero';
    } else if (activeTab === 'withdraw') {
      if (selectedDwAcc && selectedDwAcc.balance < parseFloat(dwAmount)) {
        errs.amount = `Insufficient funds. Available: ${formatCurrency(selectedDwAcc.balance)}`;
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateTransferForm = () => {
    const errs = {};
    if (!transferFrom) errs.from = 'Select source account';
    if (!transferTo) errs.to = 'Select recipient account';
    if (transferFrom && transferFrom === transferTo) {
      errs.to = 'Source and recipient accounts cannot be the same';
    }
    if (!transferAmount) {
      errs.amount = 'Please enter transfer amount';
    } else if (isNaN(transferAmount) || parseFloat(transferAmount) <= 0) {
      errs.amount = 'Amount must be greater than zero';
    } else {
      if (selectedFromAcc && selectedFromAcc.balance < parseFloat(transferAmount)) {
        errs.amount = `Insufficient funds in source account. Balance: ${formatCurrency(selectedFromAcc.balance)}`;
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleDepositSubmit = async (e) => {
    e.preventDefault();
    if (!validateDwForm()) return;
    setLoading(true);
    try {
      await onDeposit(dwAccountNo, parseFloat(dwAmount));
      setDwAmount('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdrawSubmit = async (e) => {
    e.preventDefault();
    if (!validateDwForm()) return;
    setLoading(true);
    try {
      await onWithdraw(dwAccountNo, parseFloat(dwAmount));
      setDwAmount('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTransferSubmit = async (e) => {
    e.preventDefault();
    if (!validateTransferForm()) return;
    setLoading(true);
    try {
      await onTransfer({
        fromAccountNumber: transferFrom,
        toAccountNumber: transferTo,
        amount: parseFloat(transferAmount)
      });
      setTransferAmount('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleHistoryLookup = async (e) => {
    e.preventDefault();
    if (!lookupAccountNo) return;
    setLoading(true);
    try {
      const data = await onFetchTransactions(lookupAccountNo);
      setHistoryLogs(data);
      const matched = accounts.find(a => a.accountNumber === lookupAccountNo);
      setSearchedAccount(matched || { accountNumber: lookupAccountNo, customer: { name: 'External/Unknown' } });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Render Account Info Widget
  const renderAccountInfo = (acc) => {
    if (!acc) return null;
    return (
      <div className="fade-in" style={{
        marginTop: '12px',
        padding: '14px 18px',
        backgroundColor: 'rgba(20, 27, 45, 0.4)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '12px', borderRadius: '8px' }}>
            {acc.customer?.name ? acc.customer.name.charAt(0).toUpperCase() : 'C'}
          </div>
          <div>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, display: 'block' }}>Account Owner</span>
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>{acc.customer?.name || 'Owner Profile'}</span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, display: 'block' }}>Available Ledger</span>
          <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--success)' }}>{formatCurrency(acc.balance)}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="fade-in">
      {/* Tabs Selector */}
      <div className="tab-container">
        <button 
          className={`tab-btn ${activeTab === 'deposit' ? 'active' : ''}`}
          onClick={() => { setActiveTab('deposit'); setErrors({}); }}
        >
          Deposit Money
        </button>
        <button 
          className={`tab-btn ${activeTab === 'withdraw' ? 'active' : ''}`}
          onClick={() => { setActiveTab('withdraw'); setErrors({}); }}
        >
          Withdraw Funds
        </button>
        <button 
          className={`tab-btn ${activeTab === 'transfer' ? 'active' : ''}`}
          onClick={() => { setActiveTab('transfer'); setErrors({}); }}
        >
          Transfer Balance
        </button>
        <button 
          className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => { setActiveTab('history'); setErrors({}); }}
        >
          Transaction History
        </button>
      </div>

      {/* Tab Panels */}
      <div style={{ maxWidth: '650px', margin: '0 auto' }}>
        
        {/* Deposit Panel */}
        {activeTab === 'deposit' && (
          <div className="glass-panel scale-in">
            <div className="panel-header">
              <span className="panel-title">
                <PlusCircle size={20} style={{ color: 'var(--success)' }} />
                <span>Credit Cash into Account</span>
              </span>
            </div>
            
            <form onSubmit={handleDepositSubmit}>
              <div className="form-group">
                <label className="form-label">Target Bank Account</label>
                <select 
                  className="form-control" 
                  value={dwAccountNo}
                  onChange={e => setDwAccountNo(e.target.value)}
                >
                  <option value="">Select Account Number...</option>
                  {accounts.map(a => (
                    <option key={a.id} value={a.accountNumber}>
                      {a.accountNumber} ({a.customer?.name}) — Balance: {formatCurrency(a.balance)}
                    </option>
                  ))}
                </select>
                {errors.account && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'block', fontWeight: 600 }}>{errors.account}</span>}
                {renderAccountInfo(selectedDwAcc)}
              </div>

              <div className="form-group">
                <label className="form-label">Deposit Amount (₹)</label>
                <div style={{ position: 'relative' }}>
                  <DollarSign size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input 
                    type="number" 
                    step="0.01"
                    className="form-control"
                    style={{ paddingLeft: '40px' }}
                    placeholder="e.g. 250.00"
                    value={dwAmount}
                    onChange={e => setDwAmount(e.target.value)}
                  />
                </div>
                {errors.amount && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'block', fontWeight: 600 }}>{errors.amount}</span>}
              </div>

              {selectedDwAcc && dwAmount && !isNaN(dwAmount) && parseFloat(dwAmount) > 0 && (
                <div className="fade-in" style={{
                  padding: '14px',
                  backgroundColor: 'rgba(16, 185, 129, 0.05)',
                  border: '1px solid rgba(16, 185, 129, 0.2)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '12px',
                  marginBottom: '20px',
                  display: 'flex',
                  justifyContent: 'space-between'
                }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Projected Balance Post-Deposit:</span>
                  <strong style={{ color: 'var(--success)' }}>
                    {formatCurrency(selectedDwAcc.balance + parseFloat(dwAmount))}
                  </strong>
                </div>
              )}

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                  {loading ? <RefreshCw className="animate-spin" size={16} /> : 'Complete Credit Transaction'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Withdraw Panel */}
        {activeTab === 'withdraw' && (
          <div className="glass-panel scale-in">
            <div className="panel-header">
              <span className="panel-title">
                <MinusCircle size={20} style={{ color: 'var(--danger)' }} />
                <span>Debit Cash from Account</span>
              </span>
            </div>

            <form onSubmit={handleWithdrawSubmit}>
              <div className="form-group">
                <label className="form-label">Source Bank Account</label>
                <select 
                  className="form-control" 
                  value={dwAccountNo}
                  onChange={e => setDwAccountNo(e.target.value)}
                >
                  <option value="">Select Account Number...</option>
                  {accounts.map(a => (
                    <option key={a.id} value={a.accountNumber}>
                      {a.accountNumber} ({a.customer?.name}) — Balance: {formatCurrency(a.balance)}
                    </option>
                  ))}
                </select>
                {errors.account && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'block', fontWeight: 600 }}>{errors.account}</span>}
                {renderAccountInfo(selectedDwAcc)}
              </div>

              <div className="form-group">
                <label className="form-label">Withdrawal Amount (₹)</label>
                <div style={{ position: 'relative' }}>
                  <DollarSign size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input 
                    type="number" 
                    step="0.01"
                    className="form-control"
                    style={{ paddingLeft: '40px' }}
                    placeholder="e.g. 100.00"
                    value={dwAmount}
                    onChange={e => setDwAmount(e.target.value)}
                  />
                </div>
                {errors.amount && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'block', fontWeight: 600 }}>{errors.amount}</span>}
              </div>

              {selectedDwAcc && dwAmount && !isNaN(dwAmount) && parseFloat(dwAmount) > 0 && selectedDwAcc.balance >= parseFloat(dwAmount) && (
                <div className="fade-in" style={{
                  padding: '14px',
                  backgroundColor: 'rgba(239, 68, 68, 0.05)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '12px',
                  marginBottom: '20px',
                  display: 'flex',
                  justifyContent: 'space-between'
                }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Projected Balance Post-Withdrawal:</span>
                  <strong style={{ color: 'var(--danger)' }}>
                    {formatCurrency(selectedDwAcc.balance - parseFloat(dwAmount))}
                  </strong>
                </div>
              )}

              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-danger" disabled={loading} style={{ width: '100%', color: 'white' }}>
                  {loading ? <RefreshCw className="animate-spin" size={16} /> : 'Complete Debit Transaction'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Transfer Panel */}
        {activeTab === 'transfer' && (
          <div className="glass-panel scale-in">
            <div className="panel-header">
              <span className="panel-title">
                <Send size={20} style={{ color: 'var(--primary)' }} />
                <span>Internal Transfer System</span>
              </span>
            </div>

            <form onSubmit={handleTransferSubmit}>
              <div className="form-group">
                <label className="form-label">Sender Account (From)</label>
                <select 
                  className="form-control" 
                  value={transferFrom}
                  onChange={e => setTransferFrom(e.target.value)}
                >
                  <option value="">Select Sender Account...</option>
                  {accounts.map(a => (
                    <option key={a.id} value={a.accountNumber}>
                      {a.accountNumber} ({a.customer?.name}) — Balance: {formatCurrency(a.balance)}
                    </option>
                  ))}
                </select>
                {errors.from && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'block', fontWeight: 600 }}>{errors.from}</span>}
                {renderAccountInfo(selectedFromAcc)}
              </div>

              <div className="form-group">
                <label className="form-label">Recipient Account (To)</label>
                <select 
                  className="form-control" 
                  value={transferTo}
                  onChange={e => setTransferTo(e.target.value)}
                >
                  <option value="">Select Recipient Account...</option>
                  {accounts.map(a => (
                    <option key={a.id} value={a.accountNumber}>
                      {a.accountNumber} ({a.customer?.name})
                    </option>
                  ))}
                </select>
                {errors.to && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'block', fontWeight: 600 }}>{errors.to}</span>}
                {renderAccountInfo(selectedToAcc)}
              </div>

              <div className="form-group">
                <label className="form-label">Transfer Amount (₹)</label>
                <div style={{ position: 'relative' }}>
                  <DollarSign size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input 
                    type="number" 
                    step="0.01"
                    className="form-control"
                    style={{ paddingLeft: '40px' }}
                    placeholder="e.g. 50.00"
                    value={transferAmount}
                    onChange={e => setTransferAmount(e.target.value)}
                  />
                </div>
                {errors.amount && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '4px', display: 'block', fontWeight: 600 }}>{errors.amount}</span>}
              </div>

              {selectedFromAcc && selectedToAcc && transferAmount && !isNaN(transferAmount) && parseFloat(transferAmount) > 0 && selectedFromAcc.balance >= parseFloat(transferAmount) && (
                <div className="fade-in" style={{
                  padding: '16px',
                  backgroundColor: 'rgba(124, 58, 237, 0.05)',
                  border: '1px solid rgba(124, 58, 237, 0.15)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '12px',
                  marginBottom: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Sender Projected:</span>
                    <strong style={{ color: 'var(--danger)' }}>
                      {formatCurrency(selectedFromAcc.balance - parseFloat(transferAmount))}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: '6px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Recipient Projected:</span>
                    <strong style={{ color: 'var(--success)' }}>
                      {formatCurrency(selectedToAcc.balance + parseFloat(transferAmount))}
                    </strong>
                  </div>
                </div>
              )}

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                  {loading ? <RefreshCw className="animate-spin" size={16} /> : 'Complete Wire Transfer'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* History Lookup Panel */}
        {activeTab === 'history' && (
          <div style={{ maxWidth: '100%' }}>
            <div className="glass-panel scale-in">
              <div className="panel-header">
                <span className="panel-title">
                  <Search size={20} style={{ color: 'var(--primary)' }} />
                  <span>Search Transaction History</span>
                </span>
              </div>

              <form onSubmit={handleHistoryLookup} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
                <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                  <label className="form-label">Select Account Audit Ledger</label>
                  <select 
                    className="form-control" 
                    value={lookupAccountNo}
                    onChange={e => setLookupAccountNo(e.target.value)}
                  >
                    <option value="">Select Account Number...</option>
                    {accounts.map(a => (
                      <option key={a.id} value={a.accountNumber}>
                        {a.accountNumber} ({a.customer?.name})
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn btn-primary" style={{ height: '48px' }} disabled={loading || !lookupAccountNo}>
                  {loading ? <RefreshCw className="animate-spin" size={16} /> : 'Search Ledger'}
                </button>
              </form>
            </div>

            {searchedAccount && (
              <div className="glass-panel scale-in" style={{ padding: '28px' }}>
                <div className="panel-header" style={{ marginBottom: '20px' }}>
                  <span className="panel-title" style={{ fontSize: '16px' }}>
                    <FileText size={16} style={{ color: 'var(--primary)' }} />
                    <span>Transaction History: <code>{searchedAccount.accountNumber}</code></span>
                  </span>
                  <div style={{ fontSize: '13px' }}>
                    Cardholder: <strong>{searchedAccount.customer?.name}</strong>
                  </div>
                </div>

                {historyLogs.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                    No banking ledger logs registered for this account indexes.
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
                        {historyLogs.map(tx => (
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
            )}
          </div>
        )}
      </div>
    </div>
  );
}
