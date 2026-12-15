import * as faceapi from '@vladmandic/face-api';

let modelsPromise;

export function loadFaceModels() {
  if (!modelsPromise) {
    modelsPromise = Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
      faceapi.nets.faceLandmark68TinyNet.loadFromUri('/models'),
      faceapi.nets.faceExpressionNet.loadFromUri('/models'),
    ]).catch((error) => {
      modelsPromise = undefined;
      throw new Error(`AI моделите не могат да бъдат заредени. Проверете файловете в public/models. ${error.message}`);
    });
  }
  return modelsPromise;
}

export async function analyzeFace(input) {
  const result = await faceapi
    .detectSingleFace(input, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.45 }))
    .withFaceLandmarks(true)
    .withFaceExpressions();

  if (!result) return null;
  return {
    box: result.detection.box,
    landmarks: result.landmarks,
    expressions: Object.fromEntries(
      ['happy', 'sad', 'angry', 'surprised', 'fearful', 'disgusted', 'neutral']
        .map((key) => [key, result.expressions[key]]),
    ),
  };
}

export function drawFaceOverlay(canvas, result, input, showLandmarks = false) {
  if (!canvas || !input) return;
  const width = input.videoWidth || input.naturalWidth || input.width;
  const height = input.videoHeight || input.naturalHeight || input.height;
  if (!width || !height) return;

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);
  if (!result) return;

  const { x, y, width: boxWidth, height: boxHeight } = result.box;
  ctx.strokeStyle = '#8f7bff';
  ctx.lineWidth = Math.max(2, width / 320);
  ctx.shadowColor = 'rgba(143, 123, 255, .7)';
  ctx.shadowBlur = 12;
  ctx.strokeRect(x, y, boxWidth, boxHeight);
  ctx.shadowBlur = 0;

  const dominant = Object.entries(result.expressions).reduce((best, current) => current[1] > best[1] ? current : best);
  const labels = {
    happy: 'Щастие', sad: 'Тъга', angry: 'Гняв', surprised: 'Изненада',
    fearful: 'Страх', disgusted: 'Отвращение', neutral: 'Неутрално',
  };
  const label = `${labels[dominant[0]]} · ${Math.round(dominant[1] * 100)}%`;
  ctx.font = `600 ${Math.max(14, width / 55)}px Inter, sans-serif`;
  const labelWidth = ctx.measureText(label).width + 20;
  const labelY = Math.max(0, y - 38);
  ctx.fillStyle = '#7764eb';
  ctx.beginPath();
  ctx.roundRect(x, labelY, labelWidth, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText(label, x + 10, labelY + 22);

  if (showLandmarks) {
    ctx.fillStyle = '#a9f2ff';
    for (const point of result.landmarks.positions) {
      ctx.beginPath();
      ctx.arc(point.x, point.y, Math.max(1.5, width / 450), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
