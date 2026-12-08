import { Combination, COLOR_HEX, sameCombination, SHAPES, toKey } from '../domain/combination';
import { Ranking } from '../domain/api';
import { ShapeGraphic } from './graphics';

function CombinationGraphic({ combination }: { combination: Combination }) {
  return (
    <svg className="combination" viewBox="0 0 420 140" aria-label={SHAPES.map((s) => `${combination[s]} ${s}`).join(', ')}>
      {SHAPES.map((shape, i) => (
        <g key={shape} transform={`translate(${70 + i * 140}, 70)`}>
          <ShapeGraphic shape={shape} fill={COLOR_HEX[combination[shape]]} strokeWidth={5} />
        </g>
      ))}
    </svg>
  );
}

interface Props {
  own: Combination;
  ranking: Ranking | null;
  error: string | null;
  onRetry: () => void;
}

export function Results({ own, ranking, error, onRetry }: Props) {
  const max = Math.max(1, ...(ranking?.ranking.map((e) => e.count) ?? []));

  return (
    <section className="results">
      <div className="own">
        <span className="label">your choice</span>
        <CombinationGraphic combination={own} />
      </div>

      {error && (
        <p className="error">
          {error} <button onClick={onRetry}>try again</button>
        </p>
      )}
      {!ranking && !error && <p className="loading">loading results …</p>}

      {ranking && (
        <>
          <h2>
            ranking <span className="total">{ranking.total} {ranking.total === 1 ? 'vote' : 'votes'}</span>
          </h2>
          <ol className="ranking">
            {ranking.ranking.map((entry) => {
              const rank = 1 + ranking.ranking.filter((e) => e.count > entry.count).length;
              const share = ranking.total ? Math.round((entry.count / ranking.total) * 100) : 0;
              const mine = sameCombination(entry.combination, own);
              return (
                <li key={toKey(entry.combination)} className={mine ? 'mine' : ''}>
                  <span className="rank">{rank}</span>
                  <CombinationGraphic combination={entry.combination} />
                  <span className="bar">
                    <span className="fill" style={{ width: `${(entry.count / max) * 100}%` }} />
                  </span>
                  <span className="count">
                    <strong>{share}%</strong>
                    <small>{entry.count}</small>
                  </span>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </section>
  );
}
