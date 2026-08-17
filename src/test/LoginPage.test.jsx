// LoginPage.test.jsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router';
import LoginPage from '../pages/LoginPage';
import { useAuth } from '../AuthContext';

vi.mock('../AuthContext', () => ({
  useAuth: vi.fn(),
}));

const mockNavigate = vi.fn();
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('LoginPage', () => {
  const loginUser = vi.fn();

  beforeEach(() => {
    loginUser.mockClear();
    mockNavigate.mockClear();
    useAuth.mockReturnValue({ loginUser });
  });

  function setup() {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );
    return { user };
  }

  it('renders email, password fields and submit button', () => {
    setup();

    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Log in' })).toBeInTheDocument();
  });

  it('lets the user type into email and password fields', async () => {
    const { user } = setup();

    await user.type(screen.getByLabelText('Email'), 'jane@example.com');
    await user.type(screen.getByLabelText('Password'), 'hunter2');

    expect(screen.getByLabelText('Email')).toHaveValue('jane@example.com');
    expect(screen.getByLabelText('Password')).toHaveValue('hunter2');
  });

  it('does not submit when email is invalid', async () => {
    const { user } = setup();

    await user.type(screen.getByLabelText('Email'), 'not-an-email');
    await user.type(screen.getByLabelText('Password'), 'hunter2');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(loginUser).not.toHaveBeenCalled();
  });

  it('calls loginUser and navigates to /otp on success', async () => {
    loginUser.mockReturnValue({ user: { name: 'Jane' }, error: null });
    const { user } = setup();

    await user.type(screen.getByLabelText('Email'), 'jane@example.com');
    await user.type(screen.getByLabelText('Password'), 'hunter2');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(loginUser).toHaveBeenCalledWith('jane@example.com', 'hunter2');
    expect(mockNavigate).toHaveBeenCalledWith('/otp', { state: { email: 'jane@example.com' } });
  });

  it('shows an error message and does not navigate on failure', async () => {
    loginUser.mockReturnValue({ user: null, error: 'Invalid credentials' });
    const { user } = setup();

    await user.type(screen.getByLabelText('Email'), 'jane@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(screen.getByText('Error: Invalid credentials')).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('clears the error message when the user edits a field again', async () => {
    loginUser.mockReturnValue({ user: null, error: 'Invalid credentials' });
    const { user } = setup();

    await user.type(screen.getByLabelText('Email'), 'jane@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(screen.getByText('Error: Invalid credentials')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email'), 'x');

    expect(screen.queryByText('Error: Invalid credentials')).not.toBeInTheDocument();
  });

  it('renders a link to the signup page', () => {
    setup();

    const link = screen.getByRole('link', { name: 'Sign up' });
    expect(link).toHaveAttribute('href', '/signup');
  });
});