import React from 'react';
import { 
  Users, 
  Landmark, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownRight, 
  RefreshCw, 
  Send, 
  PlusCircle, 
  MinusCircle, 
  FileText, 
  ChevronRight,
  TrendingUp,
  PiggyBank
} from 'lucide-react';

export default function DashboardView({ 
  currentUser,
  customers, 
  accounts, 
  onNavigate, 
  onQuickAction 
}) {
  const isAdmin = currentUser?.isAdmin;
  
  // Calculations
  const totalCustomers = customers.length;
  const totalAccounts = accounts.length;
  const totalBalance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0);
  
  // Aggregate recent transactions from all accounts
  const allTransactions = React.useMemo(() => {
    let txs = [];
    accounts.forEach(acc => {
      if (acc.transactions) {
        acc.transactions.forEach(t => {
          txs.push({
            ...t,
            accountNumber: acc.accountNumber,
            customerName: acc.customerName || acc.customer?.name || 'Unknown Customer'
          });
        });
      }
    });
    // Sort transactions by timestamp (descending)
    return txs.sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0)).slice(0, 5);
  }, [accounts]);

  // Format currency
  const formatCurrency = (amount) => {
    const val = parseFloat(amount);
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(isNaN(val) ? 0 : val);
  };

  // Generate bar chart data representing monthly inflows/outflows
  const monthlyData = [
    { label: 'Jan', deposit: 42000, withdraw: 31000 },
    { label: 'Feb', deposit: 48000, withdraw: 39000 },
    { label: 'Mar', deposit: 63000, withdraw: 42000 },
    { label: 'Apr', deposit: 55000, withdraw: 51000 },
    { label: 'May', deposit: 68000, withdraw: 54000 },
    { label: 'Jun', deposit: totalBalance * 0.45 || 61000, withdraw: totalBalance * 0.3 || 38000 },
  ];

  const maxVal = Math.max(...monthlyData.map(d => Math.max(d.deposit, d.withdraw)), 90000);

  // Colors for client avatars
  const avatarColors = [
    { bg: 'linear-gradient(135deg, #ec4899, #f43f5e)', ring: '#f43f5e', glow: 'rgba(244, 63, 94, 0.4)' },
    { bg: 'linear-gradient(135deg, #3b82f6, #06b6d4)', ring: '#06b6d4', glow: 'rgba(6, 182, 212, 0.4)' },
    { bg: 'linear-gradient(135deg, #10b981, #14b8a6)', ring: '#14b8a6', glow: 'rgba(20, 184, 166, 0.4)' },
    { bg: 'linear-gradient(135deg, #8b5cf6, #d946ef)', ring: '#8b5cf6', glow: 'rgba(139, 92, 246, 0.4)' },
    { bg: 'linear-gradient(135deg, #f59e0b, #eab308)', ring: '#eab308', glow: 'rgba(234, 179, 8, 0.4)' }
  ];

  // Helper to format mask account number
  const formatCardNumber = (accNo) => {
    if (!accNo) return '•••• •••• •••• ••••';
    // Clean and split
    const clean = accNo.replace(/[^A-Z0-9]/ig, '');
    const last4 = clean.slice(-4);
    return `ACC4 ${clean.slice(3, 7)} ${clean.slice(7, 11)} ${last4}`;
  };

  return (
    <div className="fade-in">
      
      {/* Quick Contacts Selector (Peer Carousel) */}
      <div className="quick-transfer-container">
        <h4 className="quick-transfer-title">
          {isAdmin ? 'System Client Files Quick-Access' : 'Instant Payees (Quick Transfer)'}
        </h4>
        <div className="contacts-carousel">
          {isAdmin ? (
            customers.length === 0 ? (
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>No clients registered yet.</span>
            ) : (
              customers.slice(0, 12).map((c, index) => {
                const color = avatarColors[index % avatarColors.length];
                const initials = c.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
                return (
                  <div 
                    key={c.id} 
                    className="contact-avatar-wrapper"
                    onClick={() => onNavigate('customers')}
                  >
                    <div 
                      className="contact-avatar" 
                      style={{ 
                        background: color.bg, 
                        '--ring-color': color.ring,
                        '--glow-color': color.glow
                      }}
                    >
                      {initials}
                    </div>
                    <span className="contact-name">{c.name}</span>
                  </div>
                );
              })
            )
          ) : (
            // Mock peer payees for client's dynamic wow factor
            [
              { name: 'Alex Rivera', initials: 'AR', account: 'ACC839201948', color: avatarColors[0] },
              { name: 'Sarah Croft', initials: 'SC', account: 'ACC104928503', color: avatarColors[1] },
              { name: 'Devon Miller', initials: 'DM', account: 'ACC482019482', color: avatarColors[2] },
              { name: 'Emma Watson', initials: 'EW', account: 'ACC294029482', color: avatarColors[3] },
              { name: 'James Carter', initials: 'JC', account: 'ACC940294819', color: avatarColors[4] }
            ].map((p, idx) => (
              <div 
                key={idx} 
                className="contact-avatar-wrapper"
                onClick={() => {
                  // Direct to transfer with pre-filled state
                  onQuickAction('transfer');
                }}
                title={`Quick transfer to ${p.name}`}
              >
                <div 
                  className="contact-avatar" 
                  style={{ 
                    background: p.color.bg, 
                    '--ring-color': p.color.ring,
                    '--glow-color': p.color.glow
                  }}
                >
                  {p.initials}
                </div>
                <span className="contact-name">{p.name}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Statistical Dashboard Cards */}
      <div className="dashboard-grid">
        {isAdmin ? (
          <div className="stat-card" style={{ '--border-hover': 'var(--primary)', '--glow-color': 'rgba(124, 58, 237, 0.08)' }}>
            <div className="stat-info">
              <span className="stat-label">Total Client Database</span>
              <span className="stat-value">{totalCustomers}</span>
            </div>
            <div className="stat-icon-wrapper primary">
              <Users size={24} />
            </div>
          </div>
        ) : (
          <div className="stat-card" style={{ '--border-hover': 'var(--primary)', '--glow-color': 'rgba(124, 58, 237, 0.08)' }}>
            <div className="stat-info">
              <span className="stat-label">Member Profile</span>
              <span className="stat-value" style={{ fontSize: '18px', fontWeight: 800 }}>{currentUser?.name}</span>
            </div>
            <div className="stat-icon-wrapper primary">
              <Users size={24} />
            </div>
          </div>
        )}

        <div className="stat-card" style={{ '--border-hover': 'var(--success)', '--glow-color': 'rgba(16, 185, 129, 0.08)' }}>
          <div className="stat-info">
            <span className="stat-label">{isAdmin ? 'Aggregate Bank Accounts' : 'My Active Accounts'}</span>
            <span className="stat-value">{totalAccounts}</span>
          </div>
          <div className="stat-icon-wrapper success">
            <Landmark size={24} />
          </div>
        </div>

        <div className="stat-card" style={{ '--border-hover': 'var(--danger)', '--glow-color': 'rgba(239, 68, 68, 0.08)' }}>
          <div className="stat-info">
            <span className="stat-label">{isAdmin ? 'Total Vault Holdings' : 'My Vault Balance'}</span>
            <span className="stat-value">{formatCurrency(totalBalance)}</span>
          </div>
          <div className="stat-icon-wrapper danger">
            <Wallet size={24} />
          </div>
        </div>
      </div>

      {/* Accounts Virtual Credit Cards Display */}
      <h3 style={{ fontSize: '16px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)', marginBottom: '16px' }}>
        {isAdmin ? 'Active System Accounts Ledger' : 'My Digital Cards'}
      </h3>
      
      {accounts.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '40px', marginBottom: '32px' }}>
          <span style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '16px' }}>No active accounts found.</span>
          <button className="btn btn-primary" onClick={() => onNavigate('accounts')}>
            Open New Bank Account
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px', marginBottom: '32px' }}>
          {accounts.slice(0, 3).map((acc) => {
            const accType = acc.accountType?.toLowerCase() || 'savings';
            return (
              <div 
                key={acc.id} 
                className={`credit-card ${accType}`}
                onClick={() => onNavigate('accounts')}
                title="Click to manage account"
              >
                <div className="card-decal-shimmer"></div>
                <div className="card-top">
                  <span className="card-bank-name">Zenith Vault</span>
                  <span className="card-network">{acc.accountType}</span>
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
                    <div className="card-owner-lbl">Account Holder</div>
                    <div className="card-owner-name">{acc.customer?.name || currentUser?.name || 'Client Holder'}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Grid of chart and actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '7fr 5fr', gap: '30px', marginBottom: '32px' }}>
        
        {/* Trend Chart Panel */}
        <div className="glass-panel" style={{ marginBottom: 0 }}>
          <div className="panel-header">
            <div className="panel-title">
              <TrendingUp size={20} style={{ color: 'var(--primary)' }} />
              <span>Capital Inflow & Outflow Trend</span>
            </div>
            <div className="chart-legends" style={{ margin: 0 }}>
              <div className="chart-legend">
                <div className="chart-legend-color" style={{ backgroundColor: 'var(--success)' }}></div>
                <span>Deposits</span>
              </div>
              <div className="chart-legend">
                <div className="chart-legend-color" style={{ backgroundColor: 'var(--danger)' }}></div>
                <span>Withdrawals</span>
              </div>
            </div>
          </div>

          <div className="chart-container">
            {monthlyData.map((d, index) => {
              const depHeight = `${(d.deposit / maxVal) * 100}%`;
              const withHeight = `${(d.withdraw / maxVal) * 100}%`;

              return (
                <div className="chart-bar-group" key={index}>
                  <div className="chart-bar-double">
                    <div 
                      className="chart-bar inflow" 
                      style={{ height: depHeight }}
                      title={`Deposits: ${formatCurrency(d.deposit)}`}
                    ></div>
                    <div 
                      className="chart-bar outflow" 
                      style={{ height: withHeight }}
                      title={`Withdrawals: ${formatCurrency(d.withdraw)}`}
                    ></div>
                  </div>
                  <span className="chart-label">{d.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Operations panel */}
        <div className="glass-panel" style={{ marginBottom: 0 }}>
          <div className="panel-header">
            <span className="panel-title">Quick Actions</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <button className="btn btn-secondary" style={{ justifyContent: 'flex-start', padding: '16px 20px', borderRadius: 'var(--radius-md)' }} onClick={() => onQuickAction('deposit')}>
              <PlusCircle size={20} style={{ color: 'var(--success)' }} />
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 700, fontSize: '14px' }}>Vault Deposit</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>Credit funds instantly into any active account</div>
              </div>
            </button>
            <button className="btn btn-secondary" style={{ justifyContent: 'flex-start', padding: '16px 20px', borderRadius: 'var(--radius-md)' }} onClick={() => onQuickAction('withdraw')}>
              <MinusCircle size={20} style={{ color: 'var(--danger)' }} />
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 700, fontSize: '14px' }}>Vault Withdrawal</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>Securely debit funds from accounts</div>
              </div>
            </button>
            <button className="btn btn-secondary" style={{ justifyContent: 'flex-start', padding: '16px 20px', borderRadius: 'var(--radius-md)' }} onClick={() => onQuickAction('transfer')}>
              <Send size={18} style={{ color: 'var(--primary)' }} />
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 700, fontSize: '14px' }}>Internal Transfer</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>Move balances between registered customer accounts</div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Recent Transactions List */}
      <div className="glass-panel">
        <div className="panel-header">
          <span className="panel-title">
            <FileText size={18} style={{ color: 'var(--primary)' }} />
            <span>Recent System Activity</span>
          </span>
          <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('transactions')}>
            View All Logs
          </button>
        </div>

        {allTransactions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
            No recent banking transactions logged. Try making a deposit or withdrawal.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Account Number</th>
                  <th>Client</th>
                  <th>Type</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {allTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>{tx.timestamp ? new Date(tx.timestamp).toLocaleString() : 'N/A'}</td>
                    <td><code style={{ fontWeight: 700 }}>{tx.accountNumber}</code></td>
                    <td>{tx.customerName}</td>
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
