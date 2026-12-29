import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import RegisterPage from '../pages/auth/RegisterPage';
import AdminLoginPage from '../pages/auth/AdminLoginPage';
import ReportLostPage from '../pages/items/ReportLostPage';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { authService } from '../services/authService';
import { itemService } from '../services/itemService';
import { feedbackService } from '../services/portalServices';

describe('FindIt Core Pages Render & Interactive Behavior', () => {
  it('renders HomePage hero, tagline, and stats fetched from service', async () => {
    vi.spyOn(authService, 'getMe').mockRejectedValue(new Error('Guest'));
    vi.spyOn(itemService, 'getPublicStats').mockResolvedValue({
      stats: {
        totalReports: 26,
        activeLost: 11,
        activeFound: 11,
        returnedCount: 4,
        recoveryRate: 15,
        registeredStudents: 10,
        categoryCounts: { Electronics: 8 },
      },
    });
    vi.spyOn(itemService, 'getItems').mockResolvedValue({ items: [] });
    vi.spyOn(feedbackService, 'getStories').mockResolvedValue({ stories: [] });

    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter>
            <HomePage />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>
    );

    expect(screen.getByText(/Lost Something\?/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('8 items')).toBeInTheDocument();
    });
  });

  it('renders RegisterPage, AdminLoginPage, and ReportLostPage form fields', () => {
    vi.spyOn(authService, 'getMe').mockRejectedValue(new Error('Guest'));
    render(
      <AuthProvider>
        <MemoryRouter>
          <RegisterPage />
          <AdminLoginPage />
          <ReportLostPage />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText(/Create Student Account/i)).toBeInTheDocument();
    expect(screen.getByText(/Campus Admin Sign In/i)).toBeInTheDocument();
    expect(screen.getByText(/Report a Lost Item/i)).toBeInTheDocument();
  });
});
