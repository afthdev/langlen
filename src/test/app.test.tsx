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

  it('lets the user change Daily XP goal in Daily Record and Settings', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Skip for today/i }));

    fireEvent.click(screen.getByRole('button', { name: /Daily Record/i }));
    fireEvent.click(screen.getByRole('button', { name: /^100 XP$/i }));
    expect(screen.getByText(/Goal: 100 XP/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Open settings/i }));
    fireEvent.click(screen.getByRole('button', { name: /Casual · 30/i }));
    fireEvent.click(screen.getByRole('button', { name: /Close settings/i }));
    expect(screen.getByText(/Goal: 30 XP/i)).toBeInTheDocument();
  });

  it('renders the simplified TopBar with language switcher, hearts shop, and settings', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Skip for today/i }));

    expect(screen.getByRole('button', { name: /^Japanese$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^English$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Open hearts and boosts/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Open settings/i })).toBeInTheDocument();
    expect(screen.getByText('Crafted by afthdev.ai')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Open hearts and boosts/i }));
    expect(screen.getByText('Hearts & Boosts')).toBeInTheDocument();
  });

  it('renders decorative footprint trails across each unit on the learning path', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Skip for today/i }));

    const jaTrails = screen.getAllByTestId('footprint-trail');
    const jaEntries = jaTrails.filter((el) => el.getAttribute('data-trail-variant') === 'entry');
    const jaSteps = jaTrails.filter((el) => el.getAttribute('data-trail-variant') === 'step');
    const jaExits = jaTrails.filter((el) => el.getAttribute('data-trail-variant') === 'exit');

    // Japanese has 6 units and 13 lessons: 6 entry trails, 7 between-lesson trails, 5 exit trails
    expect(jaEntries).toHaveLength(6);
    expect(jaSteps).toHaveLength(7);
    expect(jaExits).toHaveLength(5);
    expect(jaEntries[0]).toHaveAttribute('data-trail-state', 'active');
    expect(jaSteps[0]).toHaveAttribute('data-trail-state', 'active');
    expect(jaExits[0]).toHaveAttribute('data-trail-state', 'locked');

    // Switch to English (5 units, 9 lessons including a 1-lesson unit)
    fireEvent.click(screen.getByRole('button', { name: /^English$/i }));
    const enTrails = screen.getAllByTestId('footprint-trail');
    expect(enTrails.filter((el) => el.getAttribute('data-trail-variant') === 'entry')).toHaveLength(5);
    expect(enTrails.filter((el) => el.getAttribute('data-trail-variant') === 'step')).toHaveLength(4);
    expect(enTrails.filter((el) => el.getAttribute('data-trail-variant') === 'exit')).toHaveLength(4);
  });

  it('supports interactive Lenny mascot pep-talk and 3D flip flashcards in Practice', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Skip for today/i }));

    // Tap interactive Lenny mascot on Learn Hero
    fireEvent.click(screen.getByRole('button', { name: /Say hi to Lenny/i }));
    expect(screen.getByText(/Ganbatte!/i)).toBeInTheDocument();

    // Open Practice -> Kana tracing canvas + 3D Flashcards flip mode
    fireEvent.click(screen.getByRole('button', { name: /^Practice$/i }));
    expect(screen.getByLabelText(/Interactive tracing canvas/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Flashcards/i }));
    expect(screen.getByText(/Card 1 \//i)).toBeInTheDocument();
    const flipCard = screen.getByRole('button', { name: /Front of flashcard/i });
    fireEvent.click(flipCard);
    expect(screen.getByRole('button', { name: /Back of flashcard/i })).toBeInTheDocument();
  });
});
