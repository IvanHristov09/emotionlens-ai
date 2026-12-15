import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AnalysisContext = createContext(null);

export function AnalysisProvider({ children }) {
  const [analyses, setAnalyses] = useState([]);

  const addAnalysis = useCallback((analysis) => {
    const record = {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      timestamp: new Date().toISOString(),
      source: analysis.source,
      dominantExpression: analysis.dominantExpression,
      expressions: { ...analysis.expressions },
    };
    setAnalyses((current) => [record, ...current]);
    return record;
  }, []);

  const value = useMemo(() => ({ analyses, addAnalysis }), [analyses, addAnalysis]);
  return <AnalysisContext.Provider value={value}>{children}</AnalysisContext.Provider>;
}

export function useAnalysis() {
  const context = useContext(AnalysisContext);
  if (!context) throw new Error('useAnalysis трябва да се използва в рамките на AnalysisProvider.');
  return context;
}
