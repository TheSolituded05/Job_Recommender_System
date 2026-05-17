import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser, registerUser } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password || (isRegister && !form.name)) {
      setError('Please fill in all required fields.');
      return;
    }
    
    setLoading(true);
    try {
      let data;
      if (isRegister) {
        data = await registerUser(form.name, form.email, form.password);
      } else {
        data = await loginUser(form.email, form.password);
      }
      
      login(data);
      navigate('/upload');
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = 'http://localhost:3000/auth/google';
  };

  return (
    <div className="relative min-h-screen bg-lavender overflow-hidden flex items-center justify-center px-4">

      {/* Grain overlay */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.038]"
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize: '180px 180px' }} />

      {/* Marquee background text */}
      <div className="absolute top-8 w-full overflow-hidden opacity-[0.07] pointer-events-none">
        <div className="marquee-track py-2">
          <h2 className="text-[9rem] font-display font-800 leading-none whitespace-nowrap text-chalk">
            {isRegister ? 'SIGN UP SIGN UP JOIN JOIN' : 'LOGIN SIGN IN ACCESS LOGIN SIGN IN'}
          </h2>
        </div>
      </div>

      {/* Floating shapes */}
      <div className="hidden lg:block absolute top-28 left-16 w-14 h-14 bg-chalk rounded-full border-2 border-chalk/40 shadow-[4px_4px_0px_rgba(255,255,255,0.3)] animate-float" />
      <div className="hidden lg:block absolute bottom-24 right-20 w-10 h-10 bg-chalk/80 rotate-45 animate-float-delayed" />

      {/* ── Card ── */}
      <div className="relative z-10 w-full max-w-md animate-slide-up mt-10">

        {/* Card shadow block */}
        <div className="absolute inset-0 translate-x-2 translate-y-2 bg-ink" />

        <div className="relative bg-chalk border-[2px] border-ink p-8 md:p-10">

          {/* Brand mark */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-lavender flex items-center justify-center border border-ink">
                <span className="font-display font-800 text-chalk text-xs">JM</span>
              </div>
              <span className="font-display font-bold text-ink text-lg tracking-tight">
                Hire<span className="text-lavender">wise</span>
              </span>
            </div>
            
            {/* Toggle Mode */}
            <button 
              onClick={() => setIsRegister(!isRegister)}
              className="text-xs font-bold text-lavender-dark hover:underline uppercase tracking-wider"
            >
              {isRegister ? 'Login instead' : 'Create account'}
            </button>
          </div>

          {/* Header */}
          <div className="mb-8">
            <div className="inline-block px-3 py-1 border-[1.5px] border-ink bg-lavender text-chalk font-bold text-[10px] uppercase tracking-widest mb-4 shadow-[2px_2px_0px_#0D0D0D]">
              {isRegister ? 'New Journey' : 'Welcome Back'}
            </div>
            <h1 className="font-display font-800 text-3xl md:text-4xl text-ink leading-tight">
              {isRegister ? 'Create Your\nAccount' : 'Sign In to\nYour Account'}
            </h1>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 p-3 bg-ink text-chalk text-sm font-body font-bold border-l-4 border-lavender animate-fade-in">
              ⚠️ {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>

            {/* Name (Register only) */}
            {isRegister && (
              <div className="animate-fade-in">
                <label htmlFor="name" className="block text-ink font-display font-bold text-xs uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="w-full px-4 py-3 bg-lavender-surface border-[1.5px] border-ink font-body text-ink placeholder:text-ink/30 focus:outline-none focus:border-lavender focus:ring-0 transition-colors"
                />
              </div>
            )}

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-ink font-display font-bold text-xs uppercase tracking-wider mb-2">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full px-4 py-3 bg-lavender-surface border-[1.5px] border-ink font-body text-ink placeholder:text-ink/30 focus:outline-none focus:border-lavender focus:ring-0 transition-colors"
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="password" className="block text-ink font-display font-bold text-xs uppercase tracking-wider">
                  Password
                </label>
                {!isRegister && (
                  <a href="#" className="text-xs font-body text-lavender-dark hover:underline">
                    Forgot password?
                  </a>
                )}
              </div>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 pr-12 bg-lavender-surface border-[1.5px] border-ink font-body text-ink placeholder:text-ink/30 focus:outline-none focus:border-lavender focus:ring-0 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink transition-colors text-sm font-bold select-none"
                  tabIndex={-1}
                >
                  {showPass ? 'HIDE' : 'SHOW'}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              id="login-submit-btn"
              type="submit"
              disabled={loading}
              className={`w-full flex items-center justify-center gap-2 font-display font-bold uppercase tracking-wider text-sm py-3.5 px-6 border-2 transition-all duration-200
                ${loading
                  ? 'bg-ink/50 text-chalk/50 border-ink/50 cursor-not-allowed'
                  : 'bg-ink text-chalk border-ink hover:bg-lavender hover:border-lavender hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#0D0D0D]'
                }`}
            >
              {loading ? (
                <>
                  <span className="loader-bar inline-block w-20 h-1 rounded" />
                  <span>{isRegister ? 'Creating...' : 'Signing in…'}</span>
                </>
              ) : (
                isRegister ? 'Create Account →' : 'Sign In →'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-ink/10" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-ink/30">or continue with</span>
            <div className="flex-1 h-px bg-ink/10" />
          </div>

          {/* Google Login */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 py-3 border-[1.5px] border-ink text-ink font-display font-bold text-xs uppercase tracking-wider hover:bg-ink hover:text-chalk hover:shadow-[4px_4px_0px_#A855F7] transition-all duration-200"
          >
            <span className="text-lg">🔵</span> Google
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
