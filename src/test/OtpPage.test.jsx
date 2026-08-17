// OtpPage.test.jsx
import { render, screen, waitForElementToBeRemoved } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router';
import OtpPage from '../pages/OtpPage';
import { useAuth } from '../AuthContext';

vi.mock('../AuthContext', () => ({
  useAuth: vi.fn(),
}));

const mockNavigate = vi.fn();
let mockLocation = { state: { email: 'jane@example.com' } };

vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useLocation: () => mockLocation,
  };
});

// Replace the real OTP widget with a plain controlled input so tests
// exercise OtpPage's own logic, not the library's focus/keyboard internals.
vi.mock('mui-one-time-password-input', () => ({
  MuiOtpInput: ({ value, onChange, onComplete }) => (
    <input
      aria-label="otp-input"
      value={value}
      onChange={(e) => {
        const newValue = e.target.value;
        onChange(newValue);
        if (newValue.length === 6) {
          onComplete(newValue);
        }
      }}
    />
  ),
}));

describe('OtpPage', () => {
  const resetOtp = vi.fn();
  const verifyOtp = vi.fn();
  const setSession = vi.fn();
  const users = [{ id: 1, email: 'jane@example.com', name: 'Jane', role: 'admin' }];

  beforeEach(() => {
    resetOtp.mockClear();
    verifyOtp.mockClear();
    setSession.mockClear();
    mockNavigate.mockClear();
    mockLocation = { state: { email: 'jane@example.com' } };
    useAuth.mockReturnValue({
      session: null,
      setSession,
      loading: false,
      users,
      otp: '123456',
      verifyOtp,
      resetOtp,
    });
  });

  function setup() {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <OtpPage />
      </MemoryRouter>
    );
    return { user };
  }

  it('calls resetOtp on mount', () => {
    setup();
    expect(resetOtp).toHaveBeenCalledTimes(1);
  });

  it('redirects to /login if no email is present in location state', () => {
    mockLocation = { state: null };
    setup();
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  it('does not redirect when email is present', () => {
    setup();
    expect(mockNavigate).not.toHaveBeenCalledWith('/login');
  });

  it('shows the OTP snackbar with the current otp', () => {
    setup();
    expect(screen.getByText('OTP: 123456')).toBeInTheDocument();
  });

 it('closes the snackbar when the close button is clicked', async () => {
  const { user } = setup();
  expect(screen.getByText('OTP: 123456')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'close' }));

  await waitForElementToBeRemoved(() => screen.queryByText('OTP: 123456'));
});

  it('logs the user in and navigates home on correct OTP', async () => {
    verifyOtp.mockReturnValue(true);
    const { user } = setup();

    await user.type(screen.getByLabelText('otp-input'), '123456');

    expect(verifyOtp).toHaveBeenCalledWith('123456');
    expect(setSession).toHaveBeenCalledWith({ userId: 1, name: 'Jane', role: 'admin' });
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('shows an error and does not navigate on incorrect OTP', async () => {
    verifyOtp.mockReturnValue(false);
    const { user } = setup();

    await user.type(screen.getByLabelText('otp-input'), '000000');

    expect(screen.getByText('Error: Incorrect OTP')).toBeInTheDocument();
    expect(setSession).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalledWith('/');
  });

  it('shows a session-expired error if the user is not found', async () => {
    mockLocation = { state: { email: 'nobody@example.com' } };
    const { user } = setup();

    await user.type(screen.getByLabelText('otp-input'), '123456');

    expect(screen.getByText('Error: Session expired, please log in again')).toBeInTheDocument();
    expect(verifyOtp).not.toHaveBeenCalled();
  });

  it('renders a link back to login', () => {
    setup();
    const link = screen.getByRole('link', { name: 'Back to login' });
    expect(link).toHaveAttribute('href', '/login');
  });
});