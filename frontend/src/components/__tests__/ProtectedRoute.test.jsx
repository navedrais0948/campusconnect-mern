import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../ProtectedRoute';

const mockUseAuth = vi.fn();
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

function renderWithRoutes(initialPath, requiredRole) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/login" element={<div>Student Login Screen</div>} />
        <Route path="/admin/login" element={<div>Admin Login Screen</div>} />
        <Route path="/student/dashboard" element={<div>Student Dashboard</div>} />
        <Route path="/admin/dashboard" element={<div>Admin Dashboard</div>} />
        <Route
          path="/secret"
          element={
            <ProtectedRoute role={requiredRole}>
              <div>Protected Content</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('ProtectedRoute', () => {
  it('shows loader while auth session is verifying', () => {
    mockUseAuth.mockReturnValue({ loading: true, isAuthenticated: false, user: null });
    renderWithRoutes('/secret', 'student');
    expect(screen.getByText(/Verifying your session/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated visitors to role-appropriate login', () => {
    mockUseAuth.mockReturnValue({ loading: false, isAuthenticated: false, user: null });
    renderWithRoutes('/secret', 'admin');
    expect(screen.getByText('Admin Login Screen')).toBeInTheDocument();
  });

  it('redirects authenticated student away from admin-only route', () => {
    mockUseAuth.mockReturnValue({ loading: false, isAuthenticated: true, user: { role: 'student' } });
    renderWithRoutes('/secret', 'admin');
    expect(screen.getByText('Student Dashboard')).toBeInTheDocument();
  });

  it('renders protected content when role matches', () => {
    mockUseAuth.mockReturnValue({ loading: false, isAuthenticated: true, user: { role: 'admin' } });
    renderWithRoutes('/secret', 'admin');
    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });
});
