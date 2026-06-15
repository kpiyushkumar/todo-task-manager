import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskFormDialog } from './TaskFormDialog';

describe('TaskFormDialog', () => {
  it('blocks submit and shows an error when the title is empty', async () => {
    const onSubmit = vi.fn();
    render(<TaskFormDialog open task={null} onClose={() => {}} onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole('button', { name: 'Create' }));

    expect(screen.getByText('Title is required')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits when a title is provided', async () => {
    const onSubmit = vi.fn().mockResolvedValue(true);
    render(<TaskFormDialog open task={null} onClose={() => {}} onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText('Title'), 'Buy milk');
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
