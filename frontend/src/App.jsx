import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Landmark, 
  Wallet, 
  Sun, 
  Moon, 
  X, 
  CheckCircle, 
  AlertCircle,
  TrendingUp,
  LayoutDashboard,
  LogOut,
} from 'lucide-react';
import DashboardView from './components/DashboardView';
import CustomersView from './components/CustomersView';
import AccountsView from './components/AccountsView';
import TransactionsView from './components/TransactionsView';
import AuthView from './components/AuthView';

function profile({ role, customer }) {
  if (role === 'ADMIN') return { name: 'Administrator', isAdmin: true };
  if (role === 'CUSTOMER' && customer?.id) return { ...customer, isAdmin: false };
  throw new Error('Invalid session response.');
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [activeView, setActiveView] = useState('dashboard');
  const [theme, setTheme] = useState('light');
  
  // Data State
  const [customers, setCustomers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  
  // UI Routing/Helper State
  const [preselectedCustomer, setPreselectedCustomer] = useState(null);
  const [transactionTab, setTransactionTab] = useState('deposit');

  const [restoring, setRestoring] = useState(true);

  useEffect(() => {
    let active = true;
    localStorage.removeItem('currentUser'); // Retire legacy browser profiles.
    fetch('/api/auth/me', { cache: 'no-store' })
      .then(async response => {
        if (response.status === 401) return;
        if (!response.ok) throw new Error();
        const user = profile(await response.json());
        if (active) setCurrentUser(user);
      })
      .catch(() => {
        if (active) showToast('Session check failed. Check the server connection.', 'danger');
      })
      .finally(() => { if (active) setRestoring(false); });
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
    return () => { active = false; };
  }, []);

  async function api(path, options = {}) {
    if (options.method && options.method !== 'GET') {
      const csrf = await fetch('/api/auth/csrf', { cache: 'no-store' });
      if (!csrf.ok) throw new Error('Could not verify session. Reload and try again.');
      const { token } = await csrf.json();
      options.headers = { ...options.headers, 'X-CSRF-TOKEN': token };
    }
    const response = await fetch(path, { ...options, cache: 'no-store' });
    if (response.status === 401 && currentUser) {
      window.location.reload();
      throw new Error('Session expired. Sign in again.');
    }
    return response;
  }

  const refreshData = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const customerPath = currentUser.isAdmin ? '/api/customers' : `/api/customers/${currentUser.id}`;
      const accountPath = currentUser.isAdmin ? '/api/accounts' : `/api/accounts/customer/${currentUser.id}`;
      const [custRes, accRes] = await Promise.all([api(customerPath), api(accountPath)]);
      if (!custRes.ok || !accRes.ok) throw new Error('Could not refresh customer and account data.');
      const customers = await custRes.json();
      const accounts = await accRes.json();
      setCustomers(currentUser.isAdmin ? customers : [customers]);
      const accountsWithTransactions = await Promise.all(accounts.map(async account => ({
        ...account,
        transactions: await fetchTransactionsOnly(account.accountNumber),
        customerName: account.customer?.name || 'Unknown'
      })));
      setAccounts(accountsWithTransactions);
    } catch (err) {
      showToast(err.message || 'Error syncing data with backend server', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const syncSession = React.useEffectEvent(refreshData);
  useEffect(() => {
    if (currentUser) syncSession();
  }, [currentUser]);

  // Theme Toggler
  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  // Toast Helper
  const showToast = (message, type = 'primary') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Error Helper
  const parseBackendError = async (res, defaultMsg) => {
    if (res.status === 502 || res.status === 503 || res.status === 504) {
      return "Service temporarily unavailable. Please try again later.";
    }
    try {
      const errorData = await res.json();
      if (errorData.errors) {
        return Object.values(errorData.errors).join(', ');
      }
      return errorData.message || defaultMsg;
    } catch {
      return defaultMsg;
    }
  };

  // AUTH ACTIONS
  const handleLogin = async (credentials) => {
    setAuthLoading(true);
    try {
      const res = await api('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      if (!res.ok) {
        const errMsg = await parseBackendError(res, 'Invalid credentials');
        throw new Error(errMsg);
      }
      
      const user = profile(await res.json());
      setCurrentUser(user);
      showToast(`Welcome back, ${user.name}!`, 'success');
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (payload, onSuccess) => {
    setAuthLoading(true);
    try {
      const res = await api('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errMsg = await parseBackendError(res, 'Registration failed');
        throw new Error(errMsg);
      }
      showToast('Registration successful! Please login.', 'success');
      if (onSuccess) onSuccess();
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const res = await api('/api/auth/logout', { method: 'POST' });
      if (!res.ok) throw new Error();
      window.location.reload();
    } catch {
      showToast('Sign out failed. Check your connection and try again.', 'danger');
    }
  };

  // CUSTOMERS
  const handleCreateCustomer = async (payload) => {
    try {
      const res = await api('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errMsg = await parseBackendError(res, 'Failed to create customer');
        throw new Error(errMsg);
      }
      showToast('Customer registered successfully!', 'success');
      refreshData();
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  const handleUpdateCustomer = async (id, payload) => {
    try {
      const res = await api(`/api/customers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errMsg = await parseBackendError(res, 'Failed to update customer');
        throw new Error(errMsg);
      }
      showToast('Customer profile updated!', 'success');
      refreshData();
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  const handleDeleteCustomer = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer? This will fail if they have open bank accounts.')) return;
    try {
      const res = await api(`/api/customers/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) {
        throw new Error('Could not delete customer. Check if accounts are still active.');
      }
      showToast('Customer deleted from record.', 'success');
      refreshData();
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  // ACCOUNTS
  const handleCreateAccount = async (customerId, payload) => {
    try {
      const res = await api(`/api/accounts/customer/${customerId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errMsg = await parseBackendError(res, 'Failed to open account');
        throw new Error(errMsg);
      }
      showToast('New bank account opened successfully!', 'success');
      refreshData();
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  const handleUpdateAccount = async (id, payload) => {
    try {
      const res = await api(`/api/accounts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errMsg = await parseBackendError(res, 'Failed to update account');
        throw new Error(errMsg);
      }
      showToast('Account status updated!', 'success');
      refreshData();
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  const handleDeleteAccount = async (id) => {
    if (!window.confirm('Are you sure you want to delete/close this account?')) return;
    try {
      const res = await api(`/api/accounts/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error(await parseBackendError(res, 'Failed to delete account'));
      showToast('Bank account closed and deleted.', 'success');
      refreshData();
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  // BANKING OPERATIONS
  const handleDeposit = async (accountNumber, amount) => {
    try {
      const res = await api(`/api/accounts/${accountNumber}/deposit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount })
      });
      if (!res.ok) {
        const errMsg = await parseBackendError(res, 'Deposit failed');
        throw new Error(errMsg);
      }
      showToast(`Deposited ${formatCurrency(amount)} successfully!`, 'success');
      refreshData();
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  const handleWithdraw = async (accountNumber, amount) => {
    try {
      const res = await api(`/api/accounts/${accountNumber}/withdraw`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount })
      });
      if (!res.ok) {
        const errMsg = await parseBackendError(res, 'Withdrawal failed');
        throw new Error(errMsg);
      }
      showToast(`Withdrew ${formatCurrency(amount)} successfully!`, 'success');
      refreshData();
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  const handleTransfer = async (transferReq) => {
    try {
      const res = await api(`/api/accounts/transfer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transferReq)
      });
      if (!res.ok) {
        const errMsg = await parseBackendError(res, 'Transfer failed');
        throw new Error(errMsg);
      }
      showToast(`Transferred ${formatCurrency(transferReq.amount)} successfully!`, 'success');
      refreshData();
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  const fetchTransactionsOnly = async (accountNumber) => {
    const res = await api(`/api/accounts/${accountNumber}/transactions`);
    if (!res.ok) throw new Error('Could not load logs');
    return await res.json();
  };

  const formatCurrency = (amount) => {
    const val = parseFloat(amount);
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(isNaN(val) ? 0 : val);
  };

  // Navigates directly to opening a new account for a specific customer
  const handleOpenAccountDirect = (customer) => {
    setPreselectedCustomer(customer);
    setActiveView('accounts');
  };

  // Handle Quick Actions from Dashboard
  const handleQuickAction = (actionType) => {
    setTransactionTab(actionType);
    setActiveView('transactions');
  };

  if (restoring) return <p role="status">Checking session...</p>;

  // Conditionally render login/registration page if currentUser is not set
  if (!currentUser) {
    return (
      <>
        <AuthView 
          onLogin={handleLogin} 
          onRegister={handleRegister} 
          loading={authLoading} 
        />
        {/* Toast Notification Display */}
        <div className="toast-container">
          {toasts.map((toast) => (
            <div className={`toast ${toast.type}`} key={toast.id}>
              {toast.type === 'success' ? (
                <CheckCircle size={18} style={{ color: 'var(--success)' }} />
              ) : (
                <AlertCircle size={18} style={{ color: 'var(--danger)' }} />
              )}
              <span className="toast-message">{toast.message}</span>
              <X size={16} className="toast-close" onClick={() => removeToast(toast.id)} />
            </div>
          ))}
        </div>
      </>
    );
  }

  return (
    <div className="app-container" aria-busy={loading}>
      {/* Sidebar Layout */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="avatar" style={{ borderRadius: 'var(--radius-md)', background: 'linear-gradient(135deg, var(--primary), #4f46e5)' }}>
            <TrendingUp size={20} />
          </div>
          <span className="sidebar-logo-text">AURA BANK</span>
        </div>

        <nav className="sidebar-menu">
          <li 
            className={`sidebar-item ${activeView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveView('dashboard')}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </li>
          
          {currentUser.isAdmin && (
            <li 
              className={`sidebar-item ${activeView === 'customers' ? 'active' : ''}`}
              onClick={() => setActiveView('customers')}
            >
              <Users size={18} />
              <span>Customers</span>
            </li>
          )}
          
          <li 
            className={`sidebar-item ${activeView === 'accounts' ? 'active' : ''}`}
            onClick={() => setActiveView('accounts')}
          >
            <Landmark size={18} />
            <span>Accounts</span>
          </li>
          <li 
            className={`sidebar-item ${activeView === 'transactions' ? 'active' : ''}`}
            onClick={() => { setActiveView('transactions'); setTransactionTab('deposit'); }}
          >
            <Wallet size={18} />
            <span>Banking Ops</span>
          </li>
        </nav>

        <div className="sidebar-footer">
          <button className="theme-toggle-btn" onClick={toggleTheme}>
            {theme === 'light' ? (
              <>
                <Moon size={16} />
                <span>Dark Mode</span>
              </>
            ) : (
              <>
                <Sun size={16} />
                <span>Light Mode</span>
              </>
            )}
          </button>
          
          <button className="theme-toggle-btn" style={{ borderColor: 'var(--danger-light)', color: 'var(--danger)' }} onClick={handleLogout}>
            <LogOut size={16} />
            <span>Log Out</span>
          </button>
          
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center' }}>
            Aura Bank Dashboard v1.0.0
          </div>
        </div>
      </aside>

      {/* Main Layout Area */}
      <main className="main-layout">
        <header className="header">
          <div className="header-title">
            <h1 className="capitalize">
              {activeView === 'dashboard' ? 'Overview' : activeView === 'transactions' ? 'Banking Operations' : activeView}
            </h1>
          </div>
          <div className="header-user">
            <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '14px', fontWeight: 600 }}>{currentUser.name}</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                {currentUser.isAdmin ? 'Staff Administrator' : `Client (ID: #${currentUser.id})`}
              </span>
            </div>
            <div className="avatar">
              {currentUser.isAdmin ? 'AD' : currentUser.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Content Router */}
        <section className="content-container">
          {activeView === 'dashboard' && (
            <DashboardView 
              currentUser={currentUser}
              customers={customers} 
              accounts={accounts}
              onNavigate={setActiveView}
              onQuickAction={handleQuickAction}
            />
          )}

          {currentUser.isAdmin && activeView === 'customers' && (
            <CustomersView 
              customers={customers}
              accounts={accounts}
              onCreateCustomer={handleCreateCustomer}
              onUpdateCustomer={handleUpdateCustomer}
              onDeleteCustomer={handleDeleteCustomer}
              onOpenAccountDirect={handleOpenAccountDirect}
            />
          )}

          {activeView === 'accounts' && (
            <AccountsView
              isAdmin={currentUser.isAdmin}
              accounts={accounts}
              customers={customers}
              onCreateAccount={handleCreateAccount}
              onUpdateAccount={handleUpdateAccount}
              onDeleteAccount={handleDeleteAccount}
              onFetchTransactions={fetchTransactionsOnly}
              preselectedCustomer={preselectedCustomer}
              onClearPreselectedCustomer={() => setPreselectedCustomer(null)}
            />
          )}

          {activeView === 'transactions' && (
            <TransactionsView 
              accounts={accounts}
              onDeposit={handleDeposit}
              onWithdraw={handleWithdraw}
              onTransfer={handleTransfer}
              onFetchTransactions={fetchTransactionsOnly}
              initialActiveTab={transactionTab}
            />
          )}
        </section>
      </main>

      {/* Toast Notification Display */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div className={`toast ${toast.type}`} key={toast.id}>
            {toast.type === 'success' ? (
              <CheckCircle size={18} style={{ color: 'var(--success)' }} />
            ) : (
              <AlertCircle size={18} style={{ color: 'var(--danger)' }} />
            )}
            <span className="toast-message">{toast.message}</span>
            <X size={16} className="toast-close" onClick={() => removeToast(toast.id)} />
          </div>
        ))}
      </div>
    </div>
  );
}
