import { render, screen } from '@testing-library/react';
import { it, expect } from 'vitest';

it('renders', () => {
  render(<div>hello</div>);
  expect(screen.getByText('hello')).toBeInTheDocument();
});