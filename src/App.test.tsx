import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('splits the default bill between the two guests', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Split the bill' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Split the bill' }));

    expect(screen.getByText(/Total with tip:/)).toHaveTextContent('$75.52');
    expect(screen.getByText(/Per person:/)).toHaveTextContent('$37.76');
  });

  it('declines to split when every guest is removed', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Remove Guest 1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove Guest 2' }));

    const splitButton = screen.getByRole('button', { name: 'Split the bill' });
    expect(splitButton).toBeDisabled();
    expect(screen.getByText(/Add at least one guest/)).toBeInTheDocument();
  });

  it('adds a guest and splits three ways', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText('New guest name'), { target: { value: 'Guest 3' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add guest' }));
    expect(screen.getByText('Guest 3')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Split the bill' }));
    expect(screen.getByText(/Per person:/)).toHaveTextContent('$25.17');
  });

  it('converts the total to pounds', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Split the bill' }));
    fireEvent.click(screen.getByRole('button', { name: 'Pounds' }));

    expect(screen.getByText(/About /)).toHaveTextContent('£59.66');
  });
});
