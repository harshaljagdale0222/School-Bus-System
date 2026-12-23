import { useState } from 'react';
import { Bus, Eye, EyeOff, Loader2, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function AuthPage() {
  const { initialized, login, register } = useAuth();
  const { toast } = useToast();
  const [mode, setMode] = useState(initialized ? 'login' : 'register');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', schoolName: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (mode === 'register' && !form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Valid email required';
    if (!form.password || form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        toast.success('Welcome back!', 'Logged In');
      } else {
        await register(form);
        toast.success('Administrator account created. Welcome!', 'Setup Complete');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)', padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 440, background: 'var(--color-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <div style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))', padding: '28px 32px', textAlign: 'center', color: '#fff' }}>
          <div style={{ width: 54, height: 54, background: 'rgba(255,255,255,0.15)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
            <Bus size={28} />
          </div>
          <h1 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 4 }}>School Bus & Van Management</h1>
          <p style={{ opacity: 0.85, fontSize: '0.85rem' }}>{mode === 'login' ? 'Sign in to your administrator account' : 'Create the owner administrator account'}</p>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {mode === 'register' && (
            <>
              <div className="form-field">
                <label className="form-label">Administrator Name <span className="form-required">*</span></label>
                <div style={{ position: 'relative' }}>
                  <User size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }} />
                  <input className={`form-input ${errors.name ? 'has-error' : ''}`} style={{ paddingLeft: 32 }} value={form.name} onChange={set('name')} placeholder="Your full name" />
                </div>
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>
              <div className="form-field">
                <label className="form-label">School / Organization Name</label>
                <input className="form-input" value={form.schoolName} onChange={set('schoolName')} placeholder="e.g. Sunshine Public School Transport" />
              </div>
            </>
          )}

          <div className="form-field">
            <label className="form-label">Email Address <span className="form-required">*</span></label>
            <div style={{ position: 'relative' }}>
              <Mail size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }} />
              <input className={`form-input ${errors.email ? 'has-error' : ''}`} style={{ paddingLeft: 32 }} type="email" value={form.email} onChange={set('email')} placeholder="admin@example.com" />
            </div>
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-field">
            <label className="form-label">Password <span className="form-required">*</span></label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }} />
              <input className={`form-input ${errors.password ? 'has-error' : ''}`} style={{ paddingLeft: 32, paddingRight: 36 }} type={showPassword ? 'text' : 'password'} value={form.password} onChange={set('password')} placeholder="Minimum 6 characters" />
              <button type="button" onClick={() => setShowPassword((v) => !v)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: 0 }}>
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {errors.password && <span className="form-error">{errors.password}</span>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '0.95rem', marginTop: 4 }}>
            {loading ? <Loader2 size={17} className="spin" /> : null}
            {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>

          {initialized && (
            <p style={{ textAlign: 'center', fontSize: '0.83rem', color: 'var(--color-text-muted)' }}>
              {mode === 'login' ? (
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setMode('register')} style={{ fontSize: '0.8rem' }}>Create new account instead</button>
              ) : (
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setMode('login')} style={{ fontSize: '0.8rem' }}>Sign in with existing account</button>
              )}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export default AuthPage;
