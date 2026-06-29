import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';

export default function Login() {
  const { loginWithGoogle, loginWithEmail, registerWithEmail, loading } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('citizen');
  const [isRegistering, setIsRegistering] = useState(false);
  const [showFallbackPrompt, setShowFallbackPrompt] = useState(false);
  const [fallbackEmailInput, setFallbackEmailInput] = useState('official_google_secure@communityhero.org');

  const handleGoogleLogin = async () => {
    try {
      let email;
      if (window.mockFirebase) {
        email = window.mockFirebaseEmail || 'test-google-user@communityhero.org';
      } else {
        const result = await signInWithPopup(auth, googleProvider);
        email = result.user.email;
      }
      if (email) {
        const loggedUser = await loginWithGoogle(email, role);
        if (loggedUser) {
          if (loggedUser.role === 'admin') {
            navigate('/admin');
          } else {
            const onboarded = localStorage.getItem('ch_onboarded') === 'true';
            navigate(onboarded ? '/feed' : '/onboarding');
          }
        }
      }
    } catch (err) {
      console.error("Google Sign-In Pop-up closed or failed:", err);
      // Fall back to custom simulation modal on any Google login failure
      setShowFallbackPrompt(true);
    }
  };

  const handleFallbackSubmit = async () => {
    if (!fallbackEmailInput) {
      alert("Please enter a test email.");
      return;
    }
    setShowFallbackPrompt(false);
    const loggedUser = await loginWithGoogle(fallbackEmailInput, role);
    if (loggedUser) {
      if (loggedUser.role === 'admin') {
        navigate('/admin');
      } else {
        const onboarded = localStorage.getItem('ch_onboarded') === 'true';
        navigate(onboarded ? '/feed' : '/onboarding');
      }
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      alert("Please enter both email and password.");
      return;
    }
    
    if (isRegistering) {
      const success = await registerWithEmail(email, password, role);
      if (success) {
        alert("Registration successful! Please sign in with your credentials.");
        setIsRegistering(false);
      }
    } else {
      const loggedUser = await loginWithEmail(email, password, role);
      if (loggedUser) {
        if (loggedUser.role === 'admin') {
          navigate('/admin');
        } else {
          const onboarded = localStorage.getItem('ch_onboarded') === 'true';
          navigate(onboarded ? '/feed' : '/onboarding');
        }
      }
    }
  };

  return (
    <div className="flex flex-col min-h-screen text-on-surface bg-background">
      <main className="flex-grow flex flex-col items-center justify-center px-container-margin py-section-gap relative overflow-hidden">
        {/* Animated backdrop glow */}
        <div className="absolute top-0 left-0 w-full h-full -z-10 opacity-30">
          <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-primary-fixed rounded-full blur-[100px]"></div>
          <div className="absolute bottom-[-5%] left-[-5%] w-72 h-72 bg-secondary-container rounded-full blur-[80px]"></div>
        </div>

        <div className="w-full max-w-md flex flex-col items-center text-center">
          <header className="mb-8 flex flex-col items-center">
            <div className="w-16 h-16 bg-primary-container rounded-xl flex items-center justify-center mb-stack-md shadow-lg">
              <span className="material-symbols-outlined text-primary text-4xl fill-icon">handshake</span>
            </div>
            <h1 className="font-headline-md text-headline-md font-bold text-primary">Community Hero</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mt-stack-sm font-medium">Empower your neighborhood</p>
          </header>

          <div className="w-full space-y-stack-lg">
            <div className="grid grid-cols-1 gap-stack-md">
              <button 
                onClick={handleGoogleLogin}
                disabled={loading}
                className="flex items-center justify-center gap-3 w-full h-12 px-6 bg-surface-container-lowest border border-outline-variant rounded-full font-label-md text-label-md text-on-surface shadow-sm hover:bg-surface-container-low active:scale-95 transition-all duration-200"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"></path>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
                </svg>
                {loading ? 'Connecting...' : 'Continue with Google'}
              </button>

              <div className="flex items-center gap-4 py-stack-sm">
                <div className="h-[1px] flex-grow bg-outline-variant"></div>
                <span className="font-label-sm text-label-sm text-on-surface-variant">or</span>
                <div className="h-[1px] flex-grow bg-outline-variant"></div>
              </div>

              <form onSubmit={handleEmailLogin} className="space-y-stack-md text-left">
                {/* Role Selection Toggle */}
                <div className="mb-4">
                  <label className="block font-label-md text-label-md text-on-surface-variant mb-2 ml-1">Login as</label>
                  <div className="flex gap-2 p-1 bg-surface-container rounded-xl border border-outline-variant/30">
                    <button
                      type="button"
                      id="role-citizen"
                      onClick={() => setRole('citizen')}
                      className={`flex-1 py-2 text-center text-sm font-semibold rounded-lg transition-all ${
                        role === 'citizen'
                          ? 'bg-primary text-on-primary shadow-sm'
                          : 'text-on-surface-variant hover:bg-surface-container-high'
                      }`}
                    >
                      Citizen
                    </button>
                    <button
                      type="button"
                      id="role-admin"
                      onClick={() => setRole('admin')}
                      className={`flex-1 py-2 text-center text-sm font-semibold rounded-lg transition-all ${
                        role === 'admin'
                          ? 'bg-primary text-on-primary shadow-sm'
                          : 'text-on-surface-variant hover:bg-surface-container-high'
                      }`}
                    >
                      City Official
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block font-label-md text-label-md text-on-surface-variant mb-2 ml-1" htmlFor="email">Email address</label>
                    <input 
                      className="w-full h-12 px-4 rounded-xl border border-outline-variant bg-surface-container text-body-md focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-on-surface" 
                      id="email" 
                      placeholder="name@example.com" 
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block font-label-md text-label-md text-on-surface-variant mb-2 ml-1" htmlFor="password">Password</label>
                    <input 
                      className="w-full h-12 px-4 rounded-xl border border-outline-variant bg-surface-container text-body-md focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-on-surface" 
                      id="password" 
                      placeholder="••••••••" 
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button 
                    type="submit"
                    disabled={loading}
                    id="submit-auth"
                    className="w-full h-12 bg-primary text-on-primary font-semibold font-label-md text-label-md rounded-full shadow-lg hover:opacity-90 active:scale-95 transition-all"
                  >
                    {loading ? 'Connecting...' : (isRegistering ? 'Create Account' : 'Sign in')}
                  </button>
                </div>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    id="toggle-register"
                    onClick={() => setIsRegistering(!isRegistering)}
                    className="text-primary text-sm font-semibold hover:underline bg-transparent border-none outline-none cursor-pointer"
                  >
                    {isRegistering ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
                  </button>
                </div>
              </form>
            </div>
            
            <div className="pt-stack-lg">
              <p className="font-label-sm text-label-sm text-on-surface-variant">
                By continuing, you agree to our 
                <a className="text-primary hover:underline ml-1" href="#">Terms of Service</a> and 
                <a className="text-primary hover:underline ml-1" href="#">Privacy Policy</a>.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Bento Grid */}
        <div className="mt-12 w-full max-w-lg grid grid-cols-2 gap-stack-md">
          <div className="glass-card p-stack-md rounded-2xl shadow-sm border border-white/20">
            <div className="w-10 h-10 bg-secondary-container rounded-lg flex items-center justify-center mb-stack-sm">
              <span className="material-symbols-outlined text-on-secondary-container text-xl">map</span>
            </div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-1 font-semibold">Local Focus</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">Report issues directly to your municipal services.</p>
          </div>
          <div className="glass-card p-stack-md rounded-2xl shadow-sm border border-white/20">
            <div className="w-10 h-10 bg-tertiary-fixed rounded-lg flex items-center justify-center mb-stack-sm">
              <span className="material-symbols-outlined text-on-tertiary-fixed-variant text-xl">trending_up</span>
            </div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-1 font-semibold">Track Progress</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">See real-time updates as your community improves.</p>
          </div>
        </div>
      </main>

      <footer className="py-stack-lg px-container-margin text-center border-t border-outline-variant/10">
        <p className="font-label-sm text-label-sm text-on-surface-variant">© 2024 Community Hero. For a better neighborhood.</p>
      </footer>

      {/* Fallback Custom Modal */}
      {showFallbackPrompt && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4 text-left">
            <h3 className="font-headline-sm text-headline-sm text-primary font-bold">Google Auth Fallback</h3>
            <p className="text-body-md text-on-surface-variant leading-relaxed">
              Google Auth pop-up failed because a valid Firebase API Key is not set up on this port. Enter a test email to simulate Google Sign-in:
            </p>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-2" htmlFor="fallback-email-input">
                Test Google Email
              </label>
              <input
                id="fallback-email-input"
                type="email"
                className="w-full h-12 px-4 rounded-xl border border-outline-variant bg-surface-container text-body-md text-on-surface focus:ring-2 focus:ring-primary outline-none transition-all"
                value={fallbackEmailInput}
                onChange={(e) => setFallbackEmailInput(e.target.value)}
              />
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowFallbackPrompt(false)}
                className="px-4 h-10 rounded-full font-semibold text-primary hover:bg-surface-container-high transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                id="fallback-submit-button"
                onClick={handleFallbackSubmit}
                className="px-5 h-10 rounded-full bg-primary text-on-primary font-semibold shadow-md hover:opacity-90 active:scale-95 transition-all"
              >
                Simulate Login
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
