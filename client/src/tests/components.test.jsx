import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Badge from '../components/common/Badge';
import Pagination from '../components/common/Pagination';
import ConfirmDialog from '../components/common/ConfirmDialog';
import FaqPage from '../pages/info/FaqPage';
import AboutPage from '../pages/info/AboutPage';
import NotFoundPage from '../pages/info/NotFoundPage';
import LoginPage from '../pages/auth/LoginPage';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { authService } from '../services/authService';

function ThemeTestConsumer() {
  const { isDark, toggleTheme } = useTheme();
  return (
    <button type="button" onClick={toggleTheme}>
      Mode:{isDark ? 'dark' : 'light'}
    </button>
  );
}

describe('FindIt Frontend UI Components & Pages', () => {
  it('renders status Badges cleanly', () => {
    render(
      <div>
        <Badge variant="lost" />
        <Badge variant="found" />
        <Badge variant="returned" />
      </div>
    );
    expect(screen.getByText('Lost')).toBeInTheDocument();
    expect(screen.getByText('Found')).toBeInTheDocument();
    expect(screen.getByText('Returned')).toBeInTheDocument();
  });

  it('toggles light and dark theme class on document root', () => {
    render(
      <ThemeProvider>
        <ThemeTestConsumer />
      </ThemeProvider>
    );
    const btn = screen.getByRole('button');
    expect(btn).toHaveTextContent('Mode:light');
    fireEvent.click(btn);
    expect(btn).toHaveTextContent('Mode:dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    fireEvent.click(btn);
  });

  it('handles Pagination navigation callbacks', () => {
    const onPageChange = vi.fn();
    render(<Pagination page={2} totalPages={5} total={42} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByText('3'));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it('invokes ConfirmDialog confirmation handler when clicked', () => {
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        isOpen
        onClose={() => {}}
        onConfirm={onConfirm}
        title="Delete Item"
        message="Confirm deletion"
        confirmText="Confirm Delete"
      />
    );
    fireEvent.click(screen.getByText('Confirm Delete'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('filters FAQ questions dynamically and renders custom 404 recovery page', () => {
    render(
      <MemoryRouter>
        <FaqPage />
      </MemoryRouter>
    );
    const input = screen.getByPlaceholderText(/Filter FAQ topics/i);
    fireEvent.change(input, { target: { value: 'Multer' } });
    expect(screen.queryByText(/How does FindIt Smart Matching work/i)).not.toBeInTheDocument();

    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>
    );
    expect(screen.getByText(/Looks like this page is lost too!/i)).toBeInTheDocument();
  });

  it('renders Smart Matching weights on AboutPage and autofills demo credentials on LoginPage', () => {
    vi.spyOn(authService, 'getMe').mockRejectedValue(new Error('No active session'));
    render(
      <MemoryRouter>
        <AboutPage />
      </MemoryRouter>
    );
    expect(screen.getByText(/Weighted Smart Matching Engine/i)).toBeInTheDocument();
    expect(screen.getByText(/30% Weight/i)).toBeInTheDocument();

    render(
      <AuthProvider>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </AuthProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: /Fill Demo/i }));
    expect(screen.getByDisplayValue('aarav.sharma@campus.edu')).toBeInTheDocument();
  });
});
