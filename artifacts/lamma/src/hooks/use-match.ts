import { useReducer } from 'react';
import {
  SAYINGS_PER_TURN,
  isRevealGame,
  type GameId,
  type MarkResult,
  type TeamIndex,
} from '@/lib/lamma';

export interface MatchState {
  phase: 'howto' | 'pass' | 'play' | 'turnEnd' | 'end';
  game: GameId;
  totalTurns: number;
  /** Which team opens; swaps on every rematch. */
  starter: TeamIndex;
  turn: number;
  scores: [number, number];
  deck: number[];
  pos: number;
  revealed: boolean;
  log: { card: number; result: MarkResult }[];
  endedEarly: boolean;
}

export type MatchAction =
  | { type: 'start'; deck: number[]; rematch?: boolean }
  | { type: 'ready' }
  | { type: 'reveal' }
  | { type: 'mark'; result: MarkResult; pos: number }
  | { type: 'timeUp'; turn: number }
  | { type: 'next' }
  | { type: 'endEarly' };

export const POINTS: Record<MarkResult, number> = {
  got: 1,
  wrong: 0,
  slip: -1,
  skip: 0,
};

export const activeTeam = (state: MatchState): TeamIndex =>
  (state.turn + state.starter) % 2 === 0 ? 0 : 1;

export const currentCard = (state: MatchState) =>
  state.deck[state.pos % state.deck.length];

function reducer(state: MatchState, action: MatchAction): MatchState {
  switch (action.type) {
    case 'start':
      return {
        ...state,
        phase: 'pass',
        starter: action.rematch ? (state.starter === 0 ? 1 : 0) : state.starter,
        turn: 0,
        scores: [0, 0],
        deck: action.deck,
        pos: 0,
        revealed: false,
        log: [],
        endedEarly: false,
      };
    case 'ready':
      return state.phase === 'pass'
        ? { ...state, phase: 'play', revealed: false, log: [] }
        : state;
    case 'reveal':
      return state.phase === 'play' ? { ...state, revealed: true } : state;
    case 'mark': {
      // `pos` ties the tap to the card it was made on, so one card scores once.
      if (state.phase !== 'play' || action.pos !== state.pos) return state;
      if (isRevealGame(state.game) && !state.revealed) return state;
      const scores: [number, number] = [...state.scores];
      scores[activeTeam(state)] += POINTS[action.result];
      const log = [
        ...state.log,
        { card: currentCard(state), result: action.result },
      ];
      const done = isRevealGame(state.game) && log.length >= SAYINGS_PER_TURN;
      return {
        ...state,
        scores,
        log,
        // Skipped cards go to the back, and return only once the rest are used.
        deck:
          action.result === 'skip'
            ? [...state.deck, currentCard(state)]
            : state.deck,
        pos: state.pos + 1,
        revealed: false,
        phase: done ? 'turnEnd' : 'play',
      };
    }
    case 'timeUp':
      // The card on screen has been seen, so it goes to the back too.
      return state.phase === 'play' && action.turn === state.turn
        ? {
            ...state,
            phase: 'turnEnd',
            deck: [...state.deck, currentCard(state)],
            pos: state.pos + 1,
          }
        : state;
    case 'next':
      if (state.phase !== 'turnEnd') return state;
      return state.turn + 1 >= state.totalTurns
        ? { ...state, phase: 'end' }
        : { ...state, phase: 'pass', turn: state.turn + 1, log: [] };
    case 'endEarly':
      return { ...state, phase: 'end', endedEarly: true };
  }
}

export function useMatch(game: GameId, turnsPerTeam: number) {
  return useReducer(reducer, {
    phase: 'howto',
    game,
    totalTurns: turnsPerTeam * 2,
    starter: 0,
    turn: 0,
    scores: [0, 0],
    deck: [],
    pos: 0,
    revealed: false,
    log: [],
    endedEarly: false,
  });
}
