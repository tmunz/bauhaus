import { Combination } from './combination';

export interface RankingEntry {
  combination: Combination;
  count: number;
}

export interface Ranking {
  total: number;
  ranking: RankingEntry[];
}

const API_URL = (process.env.API_URL ?? '').replace(/\/$/, '');

async function request(path: string, init?: RequestInit): Promise<Ranking> {
  const response = await fetch(`${API_URL}${path}`, init);
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }
  return response.json();
}

export function submitCombination(combination: Combination): Promise<Ranking> {
  return request('/api/combinations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(combination),
  });
}

export function fetchRanking(): Promise<Ranking> {
  return request('/api/combinations');
}
