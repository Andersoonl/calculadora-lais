import { render, screen, fireEvent } from '@testing-library/react';
import { DatingForm } from '@/components/forms/DatingForm';

describe('DatingForm', () => {
  const mockOnSubmit = jest.fn();

  beforeEach(() => {
    mockOnSubmit.mockClear();
  });

  it('renders form fields', () => {
    render(<DatingForm onSubmit={mockOnSubmit} />);

    expect(screen.getByLabelText(/data do exame/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/última menstruação/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /calcular/i })).toBeInTheDocument();
  });

  it('shows loading state', () => {
    render(<DatingForm onSubmit={mockOnSubmit} loading={true} />);

    const button = screen.getByRole('button', { name: /calcular/i });
    expect(button).toBeDisabled();
  });

  it('shows error message', () => {
    render(<DatingForm onSubmit={mockOnSubmit} error="Erro de teste" />);

    expect(screen.getByText(/erro de teste/i)).toBeInTheDocument();
  });
});
