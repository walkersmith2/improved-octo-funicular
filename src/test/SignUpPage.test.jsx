import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router';
import SignUpPage from '../pages/SignUpPage';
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

describe('SignUpPage', () => {
  const signUpUser = vi.fn();

  beforeEach(() => {
    signUpUser.mockClear();
    mockNavigate.mockClear();
    useAuth.mockReturnValue({ signUpUser });
  });

  function setup() {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <SignUpPage />
      </MemoryRouter>
    );
    return { user };
  }

  async function fillForm(user, { email, password, confirmPassword }) {
    if (email !== undefined) await user.type(screen.getByLabelText('Email'), email);
    if (password !== undefined) await user.type(screen.getByLabelText('Password'), password);
    if (confirmPassword !== undefined) {
      await user.type(screen.getByLabelText('Confirm Password'), confirmPassword);
    }
  }

  it('renders email, password, confirm password fields and submit button', () => {
    setup();

    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign Up' })).toBeInTheDocument();
  });

  it('does not submit when email is invalid', async () => {
  const { user } = setup();

  await user.type(screen.getByLabelText('Email'), 'not-an-email');
  await user.type(screen.getByLabelText('Password'), 'hunter2');
  await user.click(screen.getByRole('button', { name: 'Sign Up' }));

  expect(signUpUser).not.toHaveBeenCalled();
});

  it('shows an error and does not call signUpUser when passwords do not match', async () => {
    const { user } = setup();

    await fillForm(user, {
      email: 'jane@example.com',
      password: 'hunter2',
      confirmPassword: 'hunter3',
    });
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));

    expect(screen.getByText('Error: Password and Confirm Password fields must match.')).toBeInTheDocument();
    expect(signUpUser).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('calls signUpUser and navigates to /login on success', async () => {
    signUpUser.mockReturnValue({ result: { id: 1 }, error: null });
    const { user } = setup();

    await fillForm(user, {
      email: 'jane@example.com',
      password: 'hunter2',
      confirmPassword: 'hunter2',
    });
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));

    expect(signUpUser).toHaveBeenCalledWith('jane@example.com', 'hunter2');
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  it('shows an error and does not navigate when signUpUser returns an error', async () => {
    signUpUser.mockReturnValue({ result: null, error: 'Email already in use' });
    const { user } = setup();

    await fillForm(user, {
      email: 'jane@example.com',
      password: 'hunter2',
      confirmPassword: 'hunter2',
    });
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));

    expect(screen.getByText('Error: Email already in use')).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('clears the error message when the user edits any field again', async () => {
    signUpUser.mockReturnValue({ result: null, error: 'Email already in use' });
    const { user } = setup();

    await fillForm(user, {
      email: 'jane@example.com',
      password: 'hunter2',
      confirmPassword: 'hunter2',
    });
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(screen.getByText('Error: Email already in use')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Confirm Password'), '3');

    expect(screen.queryByText('Error: Email already in use')).not.toBeInTheDocument();
  });

  it('renders a link back to login', () => {
    setup();

    const link = screen.getByRole('link', { name: 'Back to login' });
    expect(link).toHaveAttribute('href', '/login');
  });
});