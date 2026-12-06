import { describe, expect, it, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from '../App';

describe('LangLen App UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('shows the optional Daily Hiragana Spark popup on Japanese visit and lets user skip it', () => {
    render(<App />);

    expect(screen.getByText('Daily Hiragana Spark')).toBeInTheDocument();
    expect(screen.getByText(/Guess today's Hiragana!/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Skip for today/i }));
    expect(screen.queryByText('Daily Hiragana Spark')).not.toBeInTheDocument();
    expect(screen.getByText('Zero Foundations: Hiragana Sparks')).toBeInTheDocument();
  });

  it('switches between Japanese and English Zero-to-Hero paths', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Skip for today/i }));

    expect(screen.getByText('Zero Foundations: Hiragana Sparks')).toBeInTheDocument();
    expect(screen.getByText('Stage 1 · Zero')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /English/i }));
    expect(screen.getByText('Zero Foundations: First Sentences')).toBeInTheDocument();
    expect(screen.getByText('Coffee & Dining')).toBeInTheDocument();
  });

  it('opens Hiragana & Katakana Alphabet Studio in Practice and toggles scripts', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Skip for today/i }));

    fireEvent.click(screen.getByRole('button', { name: /^Practice$/i }));
    expect(screen.getByText(/Hiragana & Katakana Alphabets/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Katakana/i }));
    expect(screen.getByRole('tab', { name: /Katakana/i })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getAllByText('ア').length).toBeGreaterThan(0);
  });

  it('opens Campaign Stories and plays an interactive chapter', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Skip for today/i }));

    fireEvent.click(screen.getByRole('button', { name: /^Stories$/i }));
    expect(screen.getByText("Lenny's Tokyo to Kyoto Adventure")).toBeInTheDocument();
    expect(screen.getByText('Touchdown in Tokyo')).toBeInTheDocument();
    expect(screen.getByText('Sunset in Kyoto (Hero Finale)')).toBeInTheDocument();

    const playButtons = screen.getAllByRole('button', { name: /^Play$/i });
    fireEvent.click(playButtons[0]);
    expect(screen.getByText(/Chapter 1 · Narita Airport/i)).toBeInTheDocument();
  });

  it('launches Zero Step 1 lesson and checks an answer', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Skip for today/i }));

    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));
    expect(screen.getByText('あ')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /a \(ah\)/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Check$/i }));
    expect(screen.getByText(/Spot on!/i)).toBeInTheDocument();
  });

  it('keeps the Daily XP goal fixed at 50 XP with no user-editable goal controls', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Skip for today/i }));

    // Daily Record tab shows read-only 50 XP standard badge and no 30/100 XP buttons
    fireEvent.click(screen.getByRole('button', { name: /Daily Record/i }));
    expect(screen.getByText('Standard · 50 XP')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /30 XP/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /100 XP/i })).not.toBeInTheDocument();

    // Settings modal shows read-only 50 XP / day badge and no goal switcher buttons
    fireEvent.click(screen.getByRole('button', { name: /Open settings/i }));
    expect(screen.getByText('50 XP / day')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Casual/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Focused/i })).not.toBeInTheDocument();
  });

  it('renders the simplified TopBar with language switcher, hearts shop, and settings', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Skip for today/i }));

    expect(screen.getByRole('button', { name: /^Japanese$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^English$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Open hearts and boosts/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Open settings/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Open hearts and boosts/i }));
    expect(screen.getByText('Hearts & Boosts')).toBeInTheDocument();
  });
});
