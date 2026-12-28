import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import EventCard from '../EventCard';
import ConfirmModal from '../ConfirmModal';
import Pagination from '../Pagination';

describe('EventCard', () => {
  const sampleEvent = {
    _id: 'abc123',
    title: 'Design Systems Workshop',
    description: 'Practical hands-on session covering tokens and accessible components.',
    category: 'Workshop',
    date: '2027-05-01T00:00:00.000Z',
    startTime: '10:00 AM',
    venue: 'Studio 204',
    organizer: 'Digital Club',
    capacity: 50,
    registrationCount: 20,
    seatsLeft: 30,
    status: 'upcoming',
    isRegistered: true,
  };

  it('renders event metadata, seat count, and registered badge', () => {
    render(
      <MemoryRouter>
        <EventCard event={sampleEvent} />
      </MemoryRouter>
    );
    expect(screen.getByText('Design Systems Workshop')).toBeInTheDocument();
    expect(screen.getByText('Studio 204')).toBeInTheDocument();
    expect(screen.getByText('20 / 50 registered')).toBeInTheDocument();
    expect(screen.getByText('30 left')).toBeInTheDocument();
    expect(screen.getByText('Registered')).toBeInTheDocument();
  });
});

describe('ConfirmModal', () => {
  it('invokes onConfirm and closes on Escape key', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ConfirmModal
        open
        title="Delete event?"
        message="This cannot be undone."
        confirmLabel="Delete"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('renders nothing when closed', () => {
    const { container } = render(<ConfirmModal open={false} onConfirm={() => {}} onCancel={() => {}} />);
    expect(container.firstChild).toBeNull();
  });
});

describe('Pagination', () => {
  it('hides when only one page exists and switches pages when clicked', () => {
    const { container } = render(
      <Pagination page={1} pages={1} total={3} limit={9} onPageChange={() => {}} />
    );
    expect(container.firstChild).toBeNull();

    const onPageChange = vi.fn();
    render(<Pagination page={1} pages={3} total={25} limit={9} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
