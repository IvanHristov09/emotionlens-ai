import { useEffect, useState } from 'react';
import { loadFaceModels } from '../services/faceApi.js';

export default function useFaceModels() {
  const [modelsReady, setModelsReady] = useState(false);
  const [modelError, setModelError] = useState('');

  useEffect(() => {
    let active = true;
    loadFaceModels()
      .then(() => { if (active) setModelsReady(true); })
      .catch((failure) => { if (active) setModelError(failure.message); });
    return () => { active = false; };
  }, []);

  return { modelsReady, modelError };
}
