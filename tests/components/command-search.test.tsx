import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CommandSearch } from '@/components/CommandSearch';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe('CommandSearch', () => {
  it('opens on Ctrl+K and closes on Escape', () => {
    render(<CommandSearch />);
    expect(screen.queryByPlaceholderText(/search prompts, skills/i)).toBeNull();
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(screen.getByPlaceholderText(/search prompts, skills/i)).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByPlaceholderText(/search prompts, skills/i)).toBeNull();
  });
});
