// Every word the game shows, in English and Indonesian. Components never hard-code text;
// they ask for it here, so adding a language means adding one more block below.

import { createContext } from 'svelte';
import { formatTime } from './format';

export type Lang = 'en' | 'id';

export const TEXTS = {
  en: {
    title: 'Memory Match',
    intro: 'Flip two cards at a time and find every pair.',
    chooseLevel: 'Choose a board',
    easy: 'Easy · 4×4',
    hard: 'Hard · 6×6',
    play: 'Play',
    moves: 'Moves',
    time: 'Time',
    best: 'Best',
    noBest: '—',
    restart: 'New game',
    menu: 'Menu',
    won: 'You won!',
    wonSummary: (moves: number, seconds: number) =>
      `${moves} moves in ${formatTime(seconds)}.`,
    newRecord: 'New best score!',
    playAgain: 'Play again',
    // The labels below are read out by screen readers, since the cards show no words.
    board: 'Cards',
    cardHidden: (n: number) => `Card ${n}, face down`,
    cardShown: (n: number, emoji: string) => `Card ${n}, ${emoji}`,
    cardMatched: (n: number, emoji: string) => `Card ${n}, ${emoji}, matched`,
  },
  id: {
    title: 'Tebak Pasangan',
    intro: 'Buka dua kartu sekaligus dan temukan semua pasangannya.',
    chooseLevel: 'Pilih papan',
    easy: 'Mudah · 4×4',
    hard: 'Sulit · 6×6',
    play: 'Main',
    moves: 'Langkah',
    time: 'Waktu',
    best: 'Terbaik',
    noBest: '—',
    restart: 'Main lagi',
    menu: 'Menu',
    won: 'Kamu menang!',
    wonSummary: (moves: number, seconds: number) =>
      `${moves} langkah dalam ${formatTime(seconds)}.`,
    newRecord: 'Rekor baru!',
    playAgain: 'Main lagi',
    board: 'Kartu',
    cardHidden: (n: number) => `Kartu ${n}, tertutup`,
    cardShown: (n: number, emoji: string) => `Kartu ${n}, ${emoji}`,
    cardMatched: (n: number, emoji: string) => `Kartu ${n}, ${emoji}, sudah cocok`,
  },
};

export type Texts = (typeof TEXTS)['en'];

// Context passes a value from a component to everything inside it, without handing it
// down as a prop through every layer. App.svelte calls setTexts; any component inside
// can call getTexts. It holds a function (a getter) so a change of language still shows.
export const [getTexts, setTexts] = createContext<() => Texts>();
