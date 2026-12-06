import { describe, expect, it, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from '../App';

describe('LangLen App UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders minimalist learning path and switches between Japanese and English', () => {
    render(<App />);

    expect(screen.getByText('LangLen')).toBeInTheDocument();
    expect(screen.getByText('First Hellos')).toBeInTheDocument();

    const englishBtn = screen.getByRole('button', { name: /English/i });
    fireEvent.click(englishBtn);

    expect(screen.getByText('Warm Hellos')).toBeInTheDocument();
    expect(screen.getByText('Coffee & Dining')).toBeInTheDocument();
  });

  it('launches a lesson and validates an answer interactively', () => {
    render(<App />);

    const continueBtn = screen.getByRole('button', { name: /Continue/i });
    fireEvent.click(continueBtn);

    // First Japanese lesson exercise 1: こんにちは -> Hello / Good afternoon
    expect(screen.getByText('こんにちは')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Hello \/ Good afternoon/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Check$/i }));

    expect(screen.getByText(/Spot on!/i)).toBeInTheDocument();
  });

  it('navigates to Daily Record and Practice views', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Daily Record/i }));
    expect(screen.getByText('Daily Record & Streak')).toBeInTheDocument();
    expect(screen.getByText('Daily Quests')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Practice/i }));
    expect(screen.getByText('Practice Arena')).toBeInTheDocument();
    expect(screen.getByText('Hiragana Soundboard')).toBeInTheDocument();
  });
});
