import { render, screen } from '@testing-library/react';
import { StatusChip } from './StatusChip';

describe('StatusChip', () => {
  it('renders a friendly label for InProgress', () => {
    render(<StatusChip status="InProgress" />);
    expect(screen.getByText('In Progress')).toBeInTheDocument();
  });
});
