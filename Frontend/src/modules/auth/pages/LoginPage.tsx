// Login Page
import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components';
import { authService } from '../auth.service';
import { useUIStore } from '@/store';
import { GoogleAuthHelper, waitForGoogleAuth } from '@/utils/google-auth';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

const LoginPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleAuthReady, setGoogleAuthReady] = useState(false);
  const addNotification = useUIStore((state) => state.addNotification);
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const googleAuthRef = useRef<GoogleAuthHelper | null>(null);

  useEffect(() => {
    // Initialize Google Identity Services
    const initGoogleAuth = async () => {
      if (!GOOGLE_CLIENT_ID) {
        console.warn('Google Client ID not configured');
        return;
      }

      try {
        await waitForGoogleAuth();
        const googleAuth = new GoogleAuthHelper(GOOGLE_CLIENT_ID);
        googleAuthRef.current = googleAuth;

        // Initialize với callback
        googleAuth.initialize((response) => {
          handleGoogleCredential(response.credential);
        });

        // Render button nếu có ref
        if (googleButtonRef.current) {
          googleAuth.renderButton(googleButtonRef.current);
        }

        setGoogleAuthReady(true);
      } catch (error) {
        console.error('Failed to initialize Google Auth:', error);
        setError('Failed to load Google Sign-In');
      }
    };

    initGoogleAuth();
  }, []);

  const handleGoogleCredential = async (idToken: string) => {
    setIsLoading(true);
    setError(null);

    try {
      // Gửi Google ID Token lên backend
      await authService.loginWithGoogle(idToken);
      
      addNotification({
        id: `login-success-${Date.now()}`,
        type: 'success',
        message: 'Login successful!',
        duration: 3000,
      });
      
      setTimeout(() => {
        window.location.href = '/';
      }, 500);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed. Please try again.';
      setError(errorMessage);
      console.error('Login failed:', error);
      
      addNotification({
        id: `login-error-${Date.now()}`,
        type: 'error',
        message: errorMessage,
        duration: 5000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // Trigger Google Sign-In popup
    if (googleAuthRef.current) {
      googleAuthRef.current.prompt();
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '100vh',
      padding: '2rem',
      background: 'var(--bg-secondary)'
    }}>
      <div style={{
        background: 'var(--bg-primary)',
        padding: '3rem',
        borderRadius: '0.5rem',
        boxShadow: 'var(--shadow)',
        maxWidth: '400px',
        width: '100%',
        textAlign: 'center'
      }}>
        <h1 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Free4Talk</h1>
        <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
          Language Exchange Platform
        </p>
        
        {error && (
          <div style={{
            padding: '1rem',
            marginBottom: '1rem',
            background: 'var(--color-danger)',
            color: 'white',
            borderRadius: '0.25rem',
            fontSize: '0.875rem'
          }}>
            {error}
          </div>
        )}

        {googleAuthReady && GOOGLE_CLIENT_ID ? (
          <div>
            {/* Google Sign-In Button */}
            <div ref={googleButtonRef} style={{ marginBottom: '1rem' }}></div>
            {/* Fallback button */}
            <Button 
              onClick={handleGoogleLogin}
              isLoading={isLoading}
              disabled={isLoading}
              style={{ width: '100%' }}
            >
              {isLoading ? 'Logging in...' : 'Or click here to sign in'}
            </Button>
          </div>
        ) : (
          <Button 
            onClick={handleGoogleLogin}
            isLoading={isLoading}
            disabled={isLoading || !GOOGLE_CLIENT_ID}
            style={{ width: '100%' }}
          >
            {isLoading ? 'Logging in...' : 'Login with Google'}
          </Button>
        )}

        {import.meta.env.DEV && (
          <p style={{
            marginTop: '1rem',
            fontSize: '0.75rem',
            color: 'var(--text-secondary)'
          }}>
            Development mode: Using mock authentication
          </p>
        )}
      </div>
    </div>
  );
};

export default LoginPage;

