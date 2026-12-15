import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, ImagePlus, LoaderCircle, RefreshCw, ScanFace, ShieldCheck, Trash2, UploadCloud } from 'lucide-react';
import PageHeading from '../components/PageHeading.jsx';
import ExpressionResults from '../components/ExpressionResults.jsx';
import { analyzeFace, drawFaceOverlay } from '../services/faceApi.js';
import useFaceModels from '../hooks/useFaceModels.js';
import { useAnalysis } from '../context/AnalysisContext.jsx';
import { getDominantExpression, normalizeExpressions } from '../utils/expressions.js';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 15 * 1024 * 1024;

export default function ImageAnalysisPage() {
  const inputRef = useRef(null);
  const imageRef = useRef(null);
  const canvasRef = useRef(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageName, setImageName] = useState('');
  const [result, setResult] = useState(null);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const { addAnalysis } = useAnalysis();
  const { modelsReady, modelError } = useFaceModels();
  const displayError = error || modelError;

  useEffect(() => () => { if (imageUrl) URL.revokeObjectURL(imageUrl); }, [imageUrl]);

  const selectImage = (file) => {
    setError('');
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type) || !/\.(jpe?g|png|webp)$/i.test(file.name)) {
      setError('Невалиден формат. Изберете JPG, JPEG, PNG или WebP изображение.');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError('Файлът е твърде голям. Максималният размер е 15 MB.');
      return;
    }
    setResult(null);
    setHasAnalyzed(false);
    setImageName(file.name);
    setImageUrl(URL.createObjectURL(file));
  };

  const runAnalysis = async () => {
    if (!imageRef.current || !modelsReady) return;
    setLoading(true);
    setError('');
    try {
      const detection = await analyzeFace(imageRef.current);
      setResult(detection);
      setHasAnalyzed(true);
      drawFaceOverlay(canvasRef.current, detection, imageRef.current);
      if (detection) {
        const expressions = normalizeExpressions(detection.expressions);
        addAnalysis({ source: 'image', dominantExpression: getDominantExpression(expressions), expressions });
      }
    } catch (failure) {
      setError(`Анализът не бе успешен. Опитайте с друга снимка. ${failure.message}`);
    } finally {
      setLoading(false);
    }
  };

  const removeImage = () => {
    setImageUrl('');
    setImageName('');
    setResult(null);
    setHasAnalyzed(false);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const expressions = result ? normalizeExpressions(result.expressions) : {};

  return (
    <div className="analysis-page">
      <PageHeading eyebrow="АНАЛИЗ · ИЗОБРАЖЕНИЕ" title="Анализ на снимка" description="Качи изображение и разгледай оценките на модела за видимото изражение.">
        <div className="model-status"><span className={`status-led ${modelsReady ? 'ready' : ''}`} />{modelsReady ? 'AI моделът е готов' : 'Зареждане на AI моделите'}</div>
      </PageHeading>
      <div className="privacy-notice"><ShieldCheck size={17} /><div><strong>Изображението остава на твоето устройство</strong><p>Файлът се обработва локално в браузъра. Не го качваме, съхраняваме или изпращаме никъде.</p></div><Check size={19} className="privacy-check" /></div>
      {displayError && <div className="error-banner"><AlertCircle size={18} /><span>{displayError}</span><button onClick={() => setError('')} aria-label="Затвори съобщението">×</button></div>}
      {!imageUrl ? (
        <section className={`upload-panel ${dragging ? 'dragging' : ''}`} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); selectImage(event.dataTransfer.files[0]); }}>
          <input ref={inputRef} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" hidden onChange={(event) => selectImage(event.target.files[0])} />
          <div className="upload-illustration"><div className="upload-icon-bg"><UploadCloud size={28} /></div><span className="upload-spark upload-spark-a">✦</span><span className="upload-spark upload-spark-b">✧</span></div>
          <h2>Качи изображение за анализ</h2><p>Плъзни снимка тук или избери файл от устройството си.</p>
          <button className="button button-primary" onClick={() => inputRef.current?.click()}><ImagePlus size={17} /> Избери изображение</button>
          <div className="upload-meta"><span>JPG</span><span>JPEG</span><span>PNG</span><span>WebP</span><i /> До 15 MB</div>
        </section>
      ) : (
        <div className="image-analysis-grid">
          <section className="panel image-panel">
            <div className="panel-header"><div><div className="section-label"><ImagePlus size={14} /> ВХОДНО ИЗОБРАЖЕНИЕ</div><h2>Твоята снимка</h2></div><span className="image-file-tag">{imageName}</span></div>
            <div className="image-preview"><img ref={imageRef} src={imageUrl} alt="Качено изображение за анализ" onLoad={(event) => { if (result) drawFaceOverlay(canvasRef.current, result, event.currentTarget); }} onError={() => setError('Снимката не може да бъде заредена. Изберете друго изображение.')} /><canvas ref={canvasRef} className="face-overlay" />{!result && !loading && <div className="image-ready"><ScanFace size={16} /> Готово за анализ</div>}{loading && <div className="image-loading"><LoaderCircle className="spin" size={25} /><span>Анализиране…</span></div>}</div>
            <div className="image-controls"><button className="button button-primary" onClick={runAnalysis} disabled={!modelsReady || loading}>{loading ? <LoaderCircle className="spin" size={17} /> : result ? <RefreshCw size={17} /> : <ScanFace size={17} />}{loading ? 'Анализиране…' : result ? 'Анализирай отново' : 'Анализирай снимката'}</button><button className="button button-secondary" onClick={removeImage} disabled={loading}><Trash2 size={16} /> Премахни снимката</button></div>
          </section>
          <section className="panel result-panel-image"><ExpressionResults expressions={expressions} detected={Boolean(result)} />{result === null && !loading && <div className="result-empty-note">{hasAnalyzed ? 'Не е открито лице. Опитайте със снимка, на която лицето е ясно видимо.' : 'Резултатите ще се покажат след анализа.'}</div>}<div className="model-foot"><span className="online-dot" /> <span>Обработка в браузъра</span></div></section>
        </div>
      )}
      {!imageUrl && <div className="upload-bottom-note"><ShieldCheck size={15} /> Избирай снимки, за които имаш право и съгласие да използваш. Резултатите са демонстрационни оценки.</div>}
      {imageUrl && <div className="disclaimer-strip"><ShieldCheck size={15} /><span>Демонстрационните резултати оценяват видимото изражение на снимката, а не действителното емоционално състояние на човека.</span></div>}
    </div>
  );
}
