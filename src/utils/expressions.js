import { Angry, Annoyed, Frown, Meh, Smile, Sparkles, Zap } from 'lucide-react';

export const EXPRESSION_META = {
  happy: { label: 'Щастие', color: '#f5c451', icon: Smile },
  sad: { label: 'Тъга', color: '#6ca8ff', icon: Frown },
  angry: { label: 'Гняв', color: '#ff667b', icon: Angry },
  surprised: { label: 'Изненада', color: '#ff9b55', icon: Sparkles },
  fearful: { label: 'Страх', color: '#bd8bff', icon: Zap },
  disgusted: { label: 'Отвращение', color: '#5bd6a0', icon: Annoyed },
  neutral: { label: 'Неутрално', color: '#9aa8bd', icon: Meh },
};

export const EXPRESSION_KEYS = Object.keys(EXPRESSION_META);

export function normalizeExpressions(expressions = {}) {
  return Object.fromEntries(EXPRESSION_KEYS.map((key) => [key, Number(expressions[key] ?? 0)]));
}

export function getDominantExpression(expressions = {}) {
  const entries = Object.entries(expressions);
  if (!entries.length) return 'neutral';
  return entries.reduce((best, current) => (current[1] > best[1] ? current : best))[0];
}

export function percentage(value = 0) {
  return Math.round(Number(value) * 100);
}
