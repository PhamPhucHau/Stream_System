// App Component - Main application entry
import React, { Suspense } from 'react';
import { RouterProvider } from 'react-router-dom';
import { ErrorBoundary } from './providers/ErrorBoundary';
import { SocketProvider } from './providers/SocketProvider';
import { ThemeProvider } from './providers/ThemeProvider';
import { NotificationContainer } from '@/components';
import { router } from './router';
import './App.css';

const LoadingFallback = () => (
  <div className="loading-container">
    <div className="loading-spinner">Loading...</div>
  </div>
);

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <SocketProvider>
          <Suspense fallback={<LoadingFallback />}>
            <RouterProvider router={router} />
            <NotificationContainer />
          </Suspense>
        </SocketProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

