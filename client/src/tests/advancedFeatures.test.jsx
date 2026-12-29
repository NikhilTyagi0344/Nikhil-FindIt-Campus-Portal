import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PasswordStrengthMeter from '../components/common/PasswordStrengthMeter';
import Avatar from '../components/common/Avatar';
import ClaimTimeline from '../components/items/ClaimTimeline';
import RecentlyViewedSection from '../components/items/RecentlyViewedSection';
import FeedbackPage from '../pages/info/FeedbackPage';
import { AuthProvider } from '../context/AuthContext';
import { authService } from '../services/authService';
import { feedbackService } from '../services/portalServices';

describe('Advanced Frontend Components & Feedback Page', () => {
  it('calculates password strength feedback accurately across complexity rules', () => {
    const { rerender } = render(<PasswordStrengthMeter password="abc" />);
    expect(screen.getByText('Very Weak')).toBeInTheDocument();

    rerender(<PasswordStrengthMeter password="Campus@2026" />);
    expect(screen.getByText('Strong')).toBeInTheDocument();
  });

  it('renders Avatar initials fallback and ClaimTimeline milestones', () => {
    render(<Avatar user={{ name: 'Nikhil Tyagi', avatarColor: '#4F46E5' }} />);
    expect(screen.getByText('NT')).toBeInTheDocument();

    render(
      <ClaimTimeline
        claim={{
          status: 'approved',
          timeline: [
            {
              status: 'pending',
              label: 'Claim Submitted',
              note: 'Proof uploaded',
              actorName: 'Aarav',
              timestamp: new Date().toISOString(),
            },
            {
              status: 'approved',
              label: 'Verified & Approved',
              note: 'Desk confirmed',
              actorName: 'Admin',
              timestamp: new Date().toISOString(),
            },
          ],
        }}
      />
    );
    expect(screen.getByText('Claim Submitted')).toBeInTheDocument();
    expect(screen.getByText('Verified & Approved')).toBeInTheDocument();
  });

  it('renders RecentlyViewedSection and clears entries on click', () => {
    const onClear = vi.fn();
    render(
      <MemoryRouter>
        <RecentlyViewedSection
          items={[
            {
              _id: 'abc123',
              title: 'Black Casio Calculator',
              type: 'lost',
              location: 'Central Library',
            },
          ]}
          onClear={onClear}
        />
      </MemoryRouter>
    );
    expect(screen.getByText('Black Casio Calculator')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Clear/i }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('submits FeedbackPage form via feedbackService cleanly', async () => {
    vi.spyOn(authService, 'getMe').mockRejectedValue(new Error('Guest'));
    const submitSpy = vi.spyOn(feedbackService, 'submit').mockResolvedValue({
      message: 'Thanks!',
      feedback: { _id: 'f1', subject: 'Great UI', message: 'Helpful portal', status: 'new' },
    });

    render(
      <AuthProvider>
        <MemoryRouter>
          <FeedbackPage />
        </MemoryRouter>
      </AuthProvider>
    );

    fireEvent.change(screen.getByPlaceholderText('Full name'), { target: { value: 'Nikhil' } });
    fireEvent.change(screen.getByPlaceholderText('you@campus.edu'), {
      target: { value: 'nikhil@campus.edu' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Found my lost keys/i), {
      target: { value: 'Awesome campus tool' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Share details/i), {
      target: { value: 'Works fast and looks clean across mobile and dark mode.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Submit Feedback/i }));

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledTimes(1);
    });
  });
});
