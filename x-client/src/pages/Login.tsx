import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/auth';

interface OAuthInitResponse {
  authUrl: string;
  state: string;
}

interface OAuthCallbackResponse {
  success: boolean;
  user?: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
    bannerUrl?: string;
    bio?: string;
    verified?: boolean;
    followersCount: number;
    followingCount: number;
    tweetsCount: number;
    joinedDate: string;
  };
  error?: string;
  accessToken?: string;
  refreshToken?: string;
}

export default function Login(): React.ReactElement {
  const navigate = useNavigate();
  const { login: authLogin } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [importMode, setImportMode] = useState(false);
  const [authToken, setAuthToken] = useState('');
  const [ct0, setCt0] = useState('');
  const [oauthLoading, setOauthLoading] = useState(false);

  // Check if we're on the callback URL
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const state = urlParams.get('state');
    const error = urlParams.get('error');

    if (error) {
      setError(`OAuth error: ${urlParams.get('error_description') || error}`);
      return;
    }

    if (code && state) {
      handleOAuthCallback(code, state);
    }
  }, []);

  const handleOAuthCallback = async (code: string, state: string): Promise<void> => {
    setOauthLoading(true);
    setError('');

    try {
      // Get the code_verifier from sessionStorage
      const storedCodeVerifier = sessionStorage.getItem('oauth_code_verifier');
      const storedState = sessionStorage.getItem('oauth_state');

      if (!storedCodeVerifier || !storedState || storedState !== state) {
        setError('Invalid OAuth state');
        setOauthLoading(false);
        return;
      }

      const resp = await fetch('http://localhost:8005/auth/oauth/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          state,
          code_verifier: storedCodeVerifier,
        }),
      });

      const data: OAuthCallbackResponse = await resp.json();

      if (data.success && data.user) {
        // Store OAuth tokens
        if (data.accessToken) {
          localStorage.setItem('x_access_token', data.accessToken);
        }
        if (data.refreshToken) {
          localStorage.setItem('x_refresh_token', data.refreshToken);
        }

        await authLogin(data.user);
        
        // Clear OAuth data from sessionStorage
        sessionStorage.removeItem('oauth_code_verifier');
        sessionStorage.removeItem('oauth_state');
        
        // Remove query params from URL
        window.history.replaceState({}, document.title, window.location.pathname);
        
        navigate('/');
      } else {
        setError(data.error || 'OAuth authentication failed');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to complete OAuth');
    } finally {
      setOauthLoading(false);
    }
  };

  const handleOAuthLogin = async (): Promise<void> => {
    setOauthLoading(true);
    setError('');

    try {
      const resp = await fetch('http://localhost:8005/auth/oauth/init', {
        method: 'GET',
      });

      const data: OAuthInitResponse = await resp.json();

      if (data.authUrl) {
        // Store state and code_verifier for later verification
        sessionStorage.setItem('oauth_state', data.state);
        
        // Generate code verifier and store it
        const codeVerifier = btoa(String.fromCharCode.apply(null, Array.from(crypto.getRandomValues(new Uint8Array(32))))).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
        sessionStorage.setItem('oauth_code_verifier', codeVerifier);

        // Redirect to X OAuth page
        window.location.href = data.authUrl;
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to initiate OAuth');
      setOauthLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Use session cookies from .env
      const resp = await fetch('http://localhost:8005/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await resp.json();
      
      if (data.success && data.user) {
        await authLogin(data.user);
        navigate('/');
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async (): Promise<void> => {
    setError('');
    setLoading(true);

    try {
      const resp = await fetch('http://localhost:8005/auth/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ auth_token: authToken, ct0 }),
      });
      const data = await resp.json();
      if (data.success && data.user) {
        await authLogin(data.user);
        navigate('/');
      } else {
        setError(data.error || 'Invalid session cookies');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to import session');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -right-1/2 w-[1000px] h-[1000px] bg-gradient-to-br from-[#1D9BF0]/10 via-transparent to-transparent rounded-full blur-3xl"/>
        <div className="absolute -bottom-1/2 -left-1/2 w-[1000px] h-[1000px] bg-gradient-to-tr from-[#F91880]/10 via-transparent to-transparent rounded-full blur-3xl"/>
      </div>

      <div className="w-full max-w-[450px] px-8 py-12 relative z-10">
        {/* Logo */}
        <div className="flex justify-center mb-10">
          <svg width="50" height="50" viewBox="0 0 24 24" fill="white">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
        </div>

        <h1 className="text-5xl font-black text-white text-center mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
          Sign in
        </h1>
        <p className="text-[#71767B] text-center mb-10">to X</p>

        {/* Sign in with X Button */}
        <button
          onClick={handleOAuthLogin}
          disabled={oauthLoading}
          className="w-full bg-white text-black font-bold rounded-full py-3 px-4 flex items-center justify-center gap-3 hover:bg-gray-100 transition-all duration-300 mb-6"
        >
          {oauthLoading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
              </svg>
              Connecting...
            </span>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="black">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
              Sign in with X
            </>
          )}
        </button>

        <div className="mt-2 mb-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#2F3336]"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-black text-[#71767B]">or continue with</span>
            </div>
          </div>
        </div>

        {/* Session Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary mt-2 py-3 text-base"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
                Signing in...
              </span>
            ) : (
              'Continue with session'
            )}
          </button>
        </form>

        <div className="mt-6">
          <button
            onClick={() => setImportMode(!importMode)}
            className="w-full text-center text-[#1D9BF0] text-sm font-bold hover:underline"
          >
            {importMode ? '← Back to sign in' : 'Import session cookies'}
          </button>
        </div>

        {importMode && (
          <div className="mt-4 space-y-3">
            <input
              type="text"
              value={authToken}
              onChange={(e) => setAuthToken(e.target.value)}
              placeholder="auth_token from browser cookies"
              className="w-full bg-transparent border-b-2 border-[#2F3336] rounded-none px-0 py-3 text-white placeholder-[#71767B] focus:border-[#1D9BF0] focus:outline-none transition-all duration-300 text-sm"
            />
            <input
              type="text"
              value={ct0}
              onChange={(e) => setCt0(e.target.value)}
              placeholder="ct0 from browser cookies"
              className="w-full bg-transparent border-b-2 border-[#2F3336] rounded-none px-0 py-3 text-white placeholder-[#71767B] focus:border-[#1D9BF0] focus:outline-none transition-all duration-300 text-sm"
            />
            <button
              onClick={handleImport}
              disabled={loading || !authToken.trim() || !ct0.trim()}
              className="w-full btn-primary py-3 text-base"
            >
              Import &amp; Sign In
            </button>
            <p className="text-[#71767B] text-xs leading-relaxed">
              Open x.com in your browser, press F12, go to Application → Cookies → https://x.com, and copy <code className="text-[#1D9BF0]">auth_token</code> and <code className="text-[#1D9BF0]">ct0</code> values.
            </p>
          </div>
        )}

        {error && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm text-center">
            {error}
          </div>
        )}

        <p className="text-[#71767B] text-xs text-center mt-8 leading-relaxed">
          By signing in, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
