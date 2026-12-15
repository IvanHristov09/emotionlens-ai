import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Camera, CameraOff, Check, Eye, EyeOff, LoaderCircle, LockKeyhole, ShieldCheck, Sparkles } from 'lucide-react';
import PageHeading from '../components/PageHeading.jsx';
import ExpressionResults from '../components/ExpressionResults.jsx';
import { analyzeFace, drawFaceOverlay } from '../services/faceApi.js';
import useFaceModels from '../hooks/useFaceModels.js';
import { useAnalysis } from '../context/AnalysisContext.jsx';
import { getDominantExpression, normalizeExpressions } from '../utils/expressions.js';

export default function LiveAnalysisPage() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const mountedRef = useRef(false);
  const busyRef = useRef(false);
  const lastSavedRef = useRef(0);
  const [cameraState, setCameraState] = useState('idle');
  const [error, setError] = useState('');
  const [showLandmarks, setShowLandmarks] = useState(false);
  const [result, setResult] = useState(null);
  const [cameraAspect, setCameraAspect] = useState('16 / 9');
  const { addAnalysis } = useAnalysis();
  const { modelsReady, modelError } = useFaceModels();
  const displayError = error || modelError;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraState((current) => current === 'error' ? current : 'idle');
  }, []);

  const startCamera = async () => {
    setError('');
    if (!modelsReady) { setError('AI моделите все още се зареждат. Опитайте отново след малко.'); return; }
    if (!navigator.mediaDevices?.getUserMedia) { setError('Този браузър не поддържа камера. Отворете приложението през localhost или HTTPS.'); return; }
    setCameraState('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setCameraState('running');
    } catch (failure) {
      if (!mountedRef.current) return;
      setCameraState('error');
      setError(failure.name === 'NotFoundError' || failure.name === 'DevicesNotFoundError'
        ? 'Не е открита камера на устройството.'
        : failure.name === 'NotAllowedError' || failure.name === 'PermissionDeniedError'
          ? 'Достъпът до камерата е отказан. Разрешете го от настройките на браузъра и опитайте отново.'
          : `Камерата не може да бъде стартирана. ${failure.message}`);
    }
  };

  useEffect(() => {
    if (cameraState !== 'running') return undefined;
    let timeout;
    let active = true;
    const detect = async () => {
      if (!active) return;
      if (!busyRef.current && videoRef.current?.readyState >= 2) {
        busyRef.current = true;
        try {
          const detection = await analyzeFace(videoRef.current);
          if (active) {
            setResult(detection);
            drawFaceOverlay(canvasRef.current, detection, videoRef.current, showLandmarks);
            const now = Date.now();
            if (detection && now - lastSavedRef.current >= 3000) {
              const expressions = normalizeExpressions(detection.expressions);
              addAnalysis({ source: 'camera', dominantExpression: getDominantExpression(expressions), expressions });
              lastSavedRef.current = now;
            }
          }
        } catch (failure) {
          if (active) setError(`Анализът не бе успешен. ${failure.message}`);
        } finally {
          busyRef.current = false;
        }
      }
      timeout = window.setTimeout(detect, 650);
    };
    detect();
    return () => { active = false; window.clearTimeout(timeout); };
  }, [cameraState, showLandmarks, addAnalysis]);

  const visibleExpressions = result ? normalizeExpressions(result.expressions) : {};
  const statusText = cameraState === 'running' ? 'Камерата работи' : cameraState === 'requesting' ? 'Изчаква се достъп' : 'Камерата е изключена';

  return (
    <div className="analysis-page">
      <PageHeading eyebrow="АНАЛИЗ · КАМЕРА" title="Анализ на живо" description="Разпознаване на видими лицеви изражения в реално време.">
        <div className="model-status"><span className={`status-led ${modelsReady ? 'ready' : ''}`} />{modelsReady ? 'AI моделът е готов' : 'Зареждане на AI моделите'}</div>
      </PageHeading>
      <div className="privacy-notice"><LockKeyhole size={17} /><div><strong>Преди да започнете — вашата поверителност е важна</strong><p>Камерата се включва само след вашето съгласие. Видео кадрите се обработват локално и не се съхраняват или изпращат.</p></div><ShieldCheck size={19} className="privacy-check" /></div>
      {displayError && <div className="error-banner"><AlertCircle size={18} /><span>{displayError}</span><button onClick={() => setError('')} aria-label="Затвори съобщението">×</button></div>}
      <div className="live-grid">
        <section className="panel camera-panel">
          <div className="panel-header"><div><div className="section-label"><Camera size={14} /> ВИДЕО ПОТОК</div><h2>Камера</h2></div><span className={`camera-state ${cameraState === 'running' ? 'active' : ''}`}><i />{statusText}</span></div>
          <div className={`camera-stage ${cameraState !== 'running' ? 'camera-idle' : ''}`} style={{ aspectRatio: cameraAspect }}>
            <video ref={videoRef} className="camera-video" autoPlay playsInline muted onLoadedMetadata={(event) => {
              const { videoWidth, videoHeight } = event.currentTarget;
              if (videoWidth && videoHeight) setCameraAspect(`${videoWidth} / ${videoHeight}`);
            }} />
            <canvas ref={canvasRef} className="face-overlay" />
            {cameraState !== 'running' && <div className="camera-placeholder"><div className="placeholder-icon">{cameraState === 'requesting' ? <LoaderCircle className="spin" size={27} /> : <CameraOff size={25} />}</div><strong>{cameraState === 'requesting' ? 'Изчакване на разрешение' : 'Камерата не е активна'}</strong><span>{cameraState === 'requesting' ? 'Потвърдете достъпа в прозореца на браузъра.' : 'Натиснете бутона по-долу, за да дадете съгласие и да започнете.'}</span></div>}
            {cameraState === 'running' && <div className="camera-rec"><i /> НА ЖИВО</div>}
            <div className="stage-corner stage-tl" /><div className="stage-corner stage-tr" /><div className="stage-corner stage-bl" /><div className="stage-corner stage-br" />
          </div>
          <div className="camera-controls">
            {cameraState === 'running' ? <button className="button button-danger" onClick={stopCamera}><CameraOff size={17} /> Спри камерата</button> : <button className="button button-primary" onClick={startCamera} disabled={!modelsReady || cameraState === 'requesting'}>{cameraState === 'requesting' ? <LoaderCircle className="spin" size={17} /> : <Camera size={17} />}{cameraState === 'requesting' ? 'Стартиране…' : 'Дай съгласие и стартирай'}</button>}
            <button className={`button button-secondary landmark-button ${showLandmarks ? 'selected' : ''}`} onClick={() => setShowLandmarks((current) => !current)} disabled={cameraState !== 'running'}>{showLandmarks ? <EyeOff size={16} /> : <Eye size={16} />}{showLandmarks ? 'Скрий лицевите точки' : 'Покажи лицевите точки'}{showLandmarks && <Check size={14} />}</button>
          </div>
          <div className="camera-hint"><Sparkles size={14} /><span>За най-добър резултат осигурете добро осветление и погледнете към камерата.</span></div>
        </section>
        <section className="panel result-panel-live"><ExpressionResults expressions={visibleExpressions} detected={Boolean(result)} /><div className="model-foot"><span className="online-dot" /> <span>Модел за изражения</span><span className="model-foot-separator">·</span><span>Локално изпълнение</span></div></section>
      </div>
      <div className="disclaimer-strip"><ShieldCheck size={15} /><span>Това е образователна демонстрация за видими лицеви изражения, а не инструмент за определяне на действителните емоции, оценяване или наблюдение.</span></div>
    </div>
  );
}
