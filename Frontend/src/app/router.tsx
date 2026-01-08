// Router Configuration
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AuthGuard } from '@/modules/auth';
import { lazy } from 'react';

// Lazy load pages for code splitting
const LoginPage = lazy(() => import('@/modules/auth/pages/LoginPage').catch(() => ({ default: () => <div>Login Page</div> })));
const RoomListPage = lazy(() => import('@/modules/room/pages/RoomListPage').catch(() => ({ default: () => <div>Room List Page</div> })));
const RoomPage = lazy(() => import('@/modules/room/pages/RoomPage').catch(() => ({ default: () => <div>Room Page</div> })));

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: (
      <AuthGuard>
        <RoomListPage />
      </AuthGuard>
    ),
  },
  {
    path: '/rooms',
    element: (
      <AuthGuard>
        <RoomListPage />
      </AuthGuard>
    ),
  },
  {
    path: '/rooms/:roomId',
    element: (
      <AuthGuard>
        <RoomPage />
      </AuthGuard>
    ),
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

