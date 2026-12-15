import { Activity, ScanFace } from 'lucide-react';
import { EXPRESSION_KEYS, EXPRESSION_META, getDominantExpression, percentage } from '../utils/expressions.js';

export default function ExpressionResults({ expressions, detected, compact = false }) {
  const dominant = detected ? getDominantExpression(expressions) : null;
  const dominantMeta = dominant ? EXPRESSION_META[dominant] : null;
  const DominantIcon = dominantMeta?.icon;
  return (
    <div className={`results-panel ${compact ? 'compact' : ''}`}>
      <div className="results-heading">
        <div><div className="section-label"><Activity size={14} /> РЕЗУЛТАТИ ОТ АНАЛИЗА</div><h2>Изражения</h2></div>
        <span className={`detection-chip ${detected ? 'is-found' : ''}`}><span />{detected ? 'Лице открито' : 'Няма лице'}</span>
      </div>
      <div className={`dominant-card ${detected ? '' : 'empty'}`} style={dominantMeta ? { '--dominant-color': dominantMeta.color } : undefined}>
        <div className="dominant-symbol">{DominantIcon ? <DominantIcon size={25} /> : <ScanFace size={23} />}</div>
        <div className="dominant-copy"><span>ПРЕОБЛАДАВАЩО ИЗРАЖЕНИЕ</span><strong>{dominantMeta?.label ?? 'Изчакване на лице'}</strong></div>
        <div className="dominant-score">{detected ? `${percentage(expressions[dominant])}%` : '—'}</div>
      </div>
      <div className="expression-list">
        {EXPRESSION_KEYS.map((key) => {
          const meta = EXPRESSION_META[key];
          const Icon = meta.icon;
          const score = detected ? percentage(expressions[key]) : 0;
          return (
            <div className="expression-row" key={key} style={{ '--expression-color': meta.color }}>
              <div className="expression-row-top"><div className="expression-name"><span className="expression-icon"><Icon size={15} /></span>{meta.label}</div><span className="expression-value">{score}%</span></div>
              <div className="progress-track"><div className="progress-fill" style={{ width: `${score}%` }} /></div>
            </div>
          );
        })}
      </div>
      {!compact && <div className="results-footnote">Оценките показват модела за видимото изражение, не действителното емоционално състояние.</div>}
    </div>
  );
}
