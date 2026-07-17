import React, { useState } from 'react';
import { Mail, Lock, User, Phone, MapPin, Landmark, ArrowRight, ShieldCheck } from 'lucide-react';

export default function AuthView({ onLogin, onRegister, loading }) {
  const [isLogin, setIsLogin] = useState(true);
  
  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!email.trim()) {
      errs.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Invalid email address';
    }
    
    if (!password.trim()) {
      errs.password = 'Password is required';
    } else if (password.length < 4) {
      errs.password = 'Password must be at least 4 characters';
    }

    if (!isLogin) {
      if (!name.trim()) errs.name = 'Full name is required';
      
      if (!phone.trim()) {
        errs.phone = 'Phone number is required';
      } else if (!/^[0-9]{10}$/.test(phone)) {
        errs.phone = 'Phone number must be exactly 10 digits';
      }
      
      if (!address.trim()) errs.address = 'Address is required';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (isLogin) {
      onLogin({ email, password });
    } else {
      onRegister({
        name,
        email,
        password,
        phoneNumber: phone,
        address
      }, () => {
        // Callback on success: reset fields and toggle to login
        setIsLogin(true);
        setPassword('');
        setErrors({});
      });
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      width: '100vw',
      background: 'radial-gradient(circle at 50% 50%, #0a0e1c 0%, #03050a 100%)',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Visual cyber glow elements in the background */}
      <div style={{
        position: 'absolute',
        width: '450px',
        height: '450px',
        background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)',
        top: '10%',
        left: '20%',
        pointerEvents: 'none'
      }}></div>
      <div style={{
        position: 'absolute',
        width: '450px',
        height: '450px',
        background: 'radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)',
        bottom: '10%',
        right: '20%',
        pointerEvents: 'none'
      }}></div>
      
      {/* Background Matrix/Grid effect */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 0)',
        backgroundSize: '24px 24px',
        pointerEvents: 'none'
      }}></div>

      <div className="glass-panel scale-in" style={{
        width: '100%',
        maxWidth: isLogin ? '460px' : '560px',
        padding: '48px 40px',
        border: '1px solid rgba(124, 58, 237, 0.15)',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5), 0 0 30px rgba(124, 58, 237, 0.05)',
        zIndex: 5
      }}>
        {/* Header Logo */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', marginBottom: '36px' }}>
          <div className="avatar" style={{ 
            width: '64px', 
            height: '64px', 
            borderRadius: '16px', 
            background: 'linear-gradient(135deg, var(--primary), #4f46e5)',
            fontSize: '24px',
            boxShadow: '0 0 20px rgba(124, 58, 237, 0.5)',
            position: 'relative'
          }}>
            <Landmark size={30} />
            <div style={{
              position: 'absolute',
              bottom: '-2px',
              right: '-2px',
              background: 'var(--success)',
              borderRadius: '50%',
              padding: '3px',
              border: '2.5px solid #0d121f',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <ShieldCheck size={10} style={{ color: 'white' }} />
            </div>
          </div>
          
          <h2 style={{ 
            fontSize: '26px', 
            fontWeight: 800, 
            letterSpacing: '-0.8px', 
            marginTop: '16px',
            background: 'linear-gradient(135deg, #ffffff 0%, #a78bfa 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            {isLogin ? 'Access Zenith Portal' : 'Create Banking Profile'}
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', textAlign: 'center', maxWidth: '360px', marginTop: '4px' }}>
            {isLogin 
              ? 'Enter credentials to authorize access to your secure digital vault' 
              : 'Complete the security registration form below to open account privileges'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* REGISTRATION ONLY: Full Name */}
          {!isLogin && (
            <div className="form-group">
              <label className="form-label">Account Holder Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  className="form-control" 
                  style={{ paddingLeft: '48px' }}
                  placeholder="e.g. Johnathan Doe"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>
              {errors.name && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '6px', display: 'block', fontWeight: 600 }}>{errors.name}</span>}
            </div>
          )}

          {/* Email Address */}
          <div className="form-group">
            <label className="form-label">Authorized Email</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="email" 
                className="form-control" 
                style={{ paddingLeft: '48px' }}
                placeholder="e.g. john@aurabank.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
            {errors.email && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '6px', display: 'block', fontWeight: 600 }}>{errors.email}</span>}
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">{isLogin ? 'Security Passcode' : 'Create Secure Passcode'}</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="password" 
                className="form-control" 
                style={{ paddingLeft: '48px' }}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
            {errors.password && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '6px', display: 'block', fontWeight: 600 }}>{errors.password}</span>}
          </div>

          {/* REGISTRATION ONLY: Phone and Address */}
          {!isLogin && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '4px' }}>
              <div className="form-group">
                <label className="form-label">Contact Phone Number</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input 
                    type="text" 
                    className="form-control" 
                    style={{ paddingLeft: '48px' }}
                    placeholder="e.g. 9876543210 (10 digits)"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                  />
                </div>
                {errors.phone && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '6px', display: 'block', fontWeight: 600 }}>{errors.phone}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Billing Address</label>
                <div style={{ position: 'relative' }}>
                  <MapPin size={16} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)' }} />
                  <textarea 
                    className="form-control" 
                    style={{ paddingLeft: '48px', resize: 'vertical' }}
                    rows="2"
                    placeholder="e.g. 123 Main St, New York"
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                  />
                </div>
                {errors.address && <span style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '6px', display: 'block', fontWeight: 600 }}>{errors.address}</span>}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ 
              width: '100%', 
              height: '48px', 
              fontSize: '15px', 
              fontWeight: 700, 
              marginTop: '16px',
              boxShadow: '0 4px 20px rgba(124, 58, 237, 0.4)'
            }} 
            disabled={loading}
          >
            {loading ? 'Processing System Signature...' : (isLogin ? 'Unlock Portal' : 'Authorize Membership')}
            {!loading && <ArrowRight size={18} style={{ marginLeft: '6px' }} />}
          </button>
        </form>

        {/* Toggle Mode */}
        <div style={{ marginTop: '28px', textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>
          {isLogin ? (
            <>
              First time at Aura?{' '}
              <span 
                style={{ color: '#c084fc', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }}
                onClick={() => { setIsLogin(false); setErrors({}); }}
              >
                Register Credentials
              </span>
            </>
          ) : (
            <>
              Already registered?{' '}
              <span 
                style={{ color: '#c084fc', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }}
                onClick={() => { setIsLogin(true); setErrors({}); }}
              >
                Return to Login
              </span>
            </>
          )}
        </div>

        {/* Quick Demo Info */}
        {isLogin && (
          <div style={{ 
            marginTop: '28px', 
            padding: '16px', 
            backgroundColor: 'rgba(20, 27, 45, 0.6)', 
            border: '1px solid rgba(255, 255, 255, 0.05)',
            borderRadius: 'var(--radius-md)', 
            fontSize: '11px', 
            color: 'var(--text-secondary)',
            lineHeight: 1.5
          }}>
            <div style={{ color: 'var(--text-primary)', fontWeight: 700, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span className="live-status-dot"></span>
              <span>Quick Login Shortcuts</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
              <button 
                type="button" 
                onClick={() => {
                  setEmail('admin@aurabank.com');
                  setPassword('admin');
                  onLogin({ email: 'admin@aurabank.com', password: 'admin' });
                }}
                style={{ 
                  padding: '8px 12px', 
                  fontSize: '11px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  background: 'rgba(124, 58, 237, 0.1)',
                  border: '1px solid rgba(124, 58, 237, 0.3)',
                  color: '#c084fc',
                  cursor: 'pointer',
                  borderRadius: '6px',
                  fontWeight: 700,
                  transition: 'all 0.2s ease',
                  outline: 'none'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(124, 58, 237, 0.2)';
                  e.currentTarget.style.border = '1px solid rgba(124, 58, 237, 0.5)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(124, 58, 237, 0.1)';
                  e.currentTarget.style.border = '1px solid rgba(124, 58, 237, 0.3)';
                }}
              >
                ⚡ Log In as Administrator (Staff)
              </button>
              
              <button 
                type="button" 
                onClick={() => {
                  setEmail('customer@aurabank.com');
                  setPassword('password');
                  onLogin({ email: 'customer@aurabank.com', password: 'password' });
                }}
                style={{ 
                  padding: '8px 12px', 
                  fontSize: '11px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  color: '#34d399',
                  cursor: 'pointer',
                  borderRadius: '6px',
                  fontWeight: 700,
                  transition: 'all 0.2s ease',
                  outline: 'none'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(16, 185, 129, 0.2)';
                  e.currentTarget.style.border = '1px solid rgba(16, 185, 129, 0.5)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(16, 185, 129, 0.1)';
                  e.currentTarget.style.border = '1px solid rgba(16, 185, 129, 0.3)';
                }}
              >
                ⚡ Log In as Default Customer (Jane Doe)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
