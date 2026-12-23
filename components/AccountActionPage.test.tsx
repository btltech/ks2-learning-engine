import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const auth = vi.hoisted(() => ({ confirmEmail: vi.fn(), checkPasswordResetCode: vi.fn(), savePasswordReset: vi.fn() }));
vi.mock('../services/firebaseAuthService', () => ({ firebaseAuthService: auth }));
import AccountActionPage from './AccountActionPage';

const open = (query: string, signedIn = false) => render(
  <MemoryRouter initialEntries={[`/account-action${query}`]}><AccountActionPage signedIn={signedIn} /></MemoryRouter>,
);

beforeEach(() => {
  vi.resetAllMocks();
  auth.confirmEmail.mockResolvedValue(undefined);
  auth.checkPasswordResetCode.mockResolvedValue('parent@example.com');
  auth.savePasswordReset.mockResolvedValue(undefined);
});

describe('AccountActionPage', () => {
  it('confirms the email only when the button is pressed, then offers sign-in', async () => {
    open('?mode=verifyEmail&oobCode=abc');
    expect(auth.confirmEmail).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm my email' }));
    await screen.findByRole('heading', { name: 'Your email is confirmed' });
    expect(auth.confirmEmail).toHaveBeenCalledWith('abc');
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeTruthy();
  });

  it('explains a used link and lets a dropped connection try again', async () => {
    auth.confirmEmail.mockRejectedValueOnce({ code: 'auth/network-request-failed' }).mockRejectedValueOnce({ code: 'auth/invalid-action-code' });
    open('?mode=verifyEmail&oobCode=abc', true);
    fireEvent.click(screen.getByRole('button', { name: 'Confirm my email' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Check your connection');
    fireEvent.click(screen.getByRole('button', { name: 'Confirm my email' }));
    await screen.findByRole('heading', { name: 'This link no longer works' });
    expect(screen.getByRole('button', { name: 'Go to DemiWura' })).toBeTruthy();
  });

  it('saves a new password only when both entries match', async () => {
    open('?mode=resetPassword&oobCode=abc');
    const first = await screen.findByLabelText('New password');
    expect(screen.getByText('parent@example.com')).toBeTruthy();
    fireEvent.change(first, { target: { value: 'new-password' } });
    fireEvent.change(screen.getByLabelText('Type it again'), { target: { value: 'different' } });
    fireEvent.submit(first.closest('form')!);
    expect(screen.getByRole('alert')).toHaveTextContent('not the same');
    expect(auth.savePasswordReset).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText('Type it again'), { target: { value: 'new-password' } });
    fireEvent.submit(first.closest('form')!);
    await screen.findByRole('heading', { name: 'Your password is changed' });
    expect(auth.savePasswordReset).toHaveBeenCalledWith('abc', 'new-password');
  });

  it('shows the old-link message when the address is incomplete', () => {
    open('');
    expect(screen.getByRole('heading', { name: 'This link no longer works' })).toBeTruthy();
  });
});
