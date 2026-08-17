import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import HomePage from '../pages/HomePage';
import { useAuth } from '../AuthContext';

vi.mock('../AuthContext', () => ({
  useAuth: vi.fn(),
}));

describe('HomePage', () => {
  const setSession = vi.fn();

  beforeEach(() => {
    setSession.mockClear();
  });

  function setup(session) {
    useAuth.mockReturnValue({ session, setSession });
    return render(<HomePage />);
  }

  it('renders the user name and role', () => {
    setup({ name: 'Jane Doe', role: 'member' });

    expect(screen.getByText('Welcome, Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('Role: member')).toBeInTheDocument();
  });

  it('disables the Edit button for non-admin users', () => {
    setup({ name: 'Jane Doe', role: 'member' });

    expect(screen.getByRole('button', { name: 'Edit' })).toBeDisabled();
  });

  it('enables the Edit button for admin users', () => {
    setup({ name: 'Jane Doe', role: 'admin' });

    expect(screen.getByRole('button', { name: 'Edit' })).toBeEnabled();
  });

  it('calls setSession(null) when Logout is clicked', async () => {
    const user = userEvent.setup();
    setup({ name: 'Jane Doe', role: 'member' });

    await user.click(screen.getByRole('button', { name: 'Logout' }));

    expect(setSession).toHaveBeenCalledTimes(1);
    expect(setSession).toHaveBeenCalledWith(null);
  });

  it('logs a message when Edit is clicked (as admin)', async () => {
    const user = userEvent.setup();
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    setup({ name: 'Jane Doe', role: 'admin' });

    await user.click(screen.getByRole('button', { name: 'Edit' }));

    expect(consoleSpy).toHaveBeenCalledWith('clicked');
    consoleSpy.mockRestore();
  });
});