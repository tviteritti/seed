import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UserForm } from './UserForm';

describe('UserForm', () => {
  const mockOnSubmit = vi.fn();

  beforeEach(() => {
    mockOnSubmit.mockClear();
  });

  it('renders form with all fields', () => {
    render(<UserForm onSubmit={mockOnSubmit} />);

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('submits form with valid data', async () => {
    const user = userEvent.setup();
    render(<UserForm onSubmit={mockOnSubmit} />);

    await user.type(screen.getByLabelText(/name/i), 'John Doe');
    await user.type(screen.getByLabelText(/email/i), 'john@example.com');
    await user.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        name: 'John Doe',
        email: 'john@example.com',
      });
    });
  });

  it('shows validation error for invalid email', async () => {
    const user = userEvent.setup();
    render(<UserForm onSubmit={mockOnSubmit} />);

    await user.type(screen.getByLabelText(/email/i), 'invalid-email');
    await user.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('shows validation error for short name', async () => {
    const user = userEvent.setup();
    render(<UserForm onSubmit={mockOnSubmit} />);

    await user.type(screen.getByLabelText(/name/i), 'A');
    await user.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(screen.getByText(/name must be at least 2 characters/i)).toBeInTheDocument();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('displays loading state', () => {
    render(<UserForm onSubmit={mockOnSubmit} isLoading />);

    expect(screen.getByRole('button', { name: /loading/i })).toBeDisabled();
  });

  it('shows error message when provided', () => {
    render(<UserForm onSubmit={mockOnSubmit} error="Network error" />);

    expect(screen.getByText('Network error')).toBeInTheDocument();
  });

  it('populates form with initial data', () => {
    const initialData = { name: 'Jane Doe', email: 'jane@example.com' };
    render(<UserForm onSubmit={mockOnSubmit} initialData={initialData} />);

    expect(screen.getByDisplayValue('Jane Doe')).toBeInTheDocument();
    expect(screen.getByDisplayValue('jane@example.com')).toBeInTheDocument();
  });

  it('clears error after user starts typing', async () => {
    const user = userEvent.setup();
    render(<UserForm onSubmit={mockOnSubmit} error="Previous error" />);

    expect(screen.getByText('Previous error')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/name/i), 'New Name');

    await waitFor(() => {
      expect(screen.queryByText('Previous error')).not.toBeInTheDocument();
    });
  });
});