import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const login = vi.fn();
const replace = vi.fn();
vi.mock('./auth-provider', () => ({ useAuth: () => ({ login }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));
vi.mock('next/link', () => ({ default: ({ children, href }: { children: React.ReactNode; href: string }) => <a href={href}>{children}</a> }));

import { ApiError } from '@/lib/http/errors';
import { LoginForm } from './login-form';

beforeEach(() => {
  login.mockReset();
  replace.mockReset();
});

describe('LoginForm', () => {
  it('validates before calling the server', async () => {
    render(<LoginForm />);
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByText('Email is required')).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it('logs in and goes to the dashboard', async () => {
    login.mockResolvedValue(undefined);
    render(<LoginForm />);
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.co');
    await userEvent.type(screen.getByLabelText('Password'), 'secret123');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/dashboard'));
    expect(login).toHaveBeenCalledWith({ email: 'a@b.co', password: 'secret123' });
  });

  it('shows the backend message on a wrong password and stays on the page', async () => {
    login.mockRejectedValue(new ApiError(401, 'Invalid email or password'));
    render(<LoginForm />);
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.co');
    await userEvent.type(screen.getByLabelText('Password'), 'nope');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
    expect(replace).not.toHaveBeenCalled();
  });
});
