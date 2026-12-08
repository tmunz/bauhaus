import { useCallback, useEffect, useState } from 'react';
import { Combination } from './domain/combination';
import { fetchRanking, Ranking, submitCombination } from './domain/api';
import { readSubmittedCombination, storeSubmittedCombination } from './domain/cookie';
import { Composer } from './ui/Composer';
import { Results } from './ui/Results';

type State =
  | { view: 'compose' }
  | { view: 'results'; own: Combination; submitted: boolean; ranking: Ranking | null; error: string | null };

function initialState(): State {
  const own = readSubmittedCombination();
  return own ? { view: 'results', own, submitted: true, ranking: null, error: null } : { view: 'compose' };
}

export function App() {
  const [state, setState] = useState<State>(initialState);

  const load = useCallback(async (own: Combination, submitted: boolean) => {
    setState({ view: 'results', own, submitted, ranking: null, error: null });
    try {
      const ranking = submitted ? await fetchRanking() : await submitCombination(own);
      if (!submitted) storeSubmittedCombination(own);
      setState({ view: 'results', own, submitted: true, ranking, error: null });
    } catch (e) {
      const error = submitted ? 'Could not load the results.' : 'Could not submit your combination.';
      setState({ view: 'results', own, submitted, ranking: null, error });
    }
  }, []);

  useEffect(() => {
    if (state.view === 'results' && state.submitted && !state.ranking && !state.error) {
      load(state.own, true);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onComplete = useCallback((combination: Combination) => load(combination, false), [load]);

  return (
    <main className="app">
      <header>
        <h1>bauhaus</h1>
        <p>
          {state.view === 'compose'
            ? 'which color belongs to which shape? drag each color onto a shape.'
            : 'which color belongs to which shape? this is how everyone decided.'}
        </p>
      </header>
      {state.view === 'compose' && <Composer onComplete={onComplete} />}
      {state.view === 'results' && (
        <Results
          own={state.own}
          ranking={state.ranking}
          error={state.error}
          onRetry={() => load(state.own, state.submitted)}
        />
      )}
      <footer>after Wassily Kandinsky's questionnaire, Bauhaus Weimar 1923</footer>
    </main>
  );
}
