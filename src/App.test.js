import { render, screen } from '@testing-library/react';
import App from './App';

test('renders EcoTrack onboarding', () => {
  render(<App />);
  expect(screen.getByText(/welcome to ecotrack/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument();
});
