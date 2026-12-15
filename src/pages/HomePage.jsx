import { ArrowDownRight, ArrowRight, BrainCircuit, Camera, Eye, ImagePlus, LockKeyhole, ScanFace, ShieldCheck, Sparkles, Target } from 'lucide-react';
import { Link } from 'react-router-dom';

const features = [
  { icon: Camera, title: 'Анализ в реално време', text: 'Наблюдавай разпознатите изражения през камерата си.', color: 'violet' },
  { icon: ImagePlus, title: 'Анализ на снимка', text: 'Качи изображение и получи резултат за секунди.', color: 'blue' },
  { icon: LockKeyhole, title: 'Поверителност на първо място', text: 'Снимките и видеото се обработват локално в браузъра.', color: 'green' },
];

export default function HomePage() {
  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-glow hero-glow-one" /><div className="hero-glow hero-glow-two" />
        <div className="hero-content">
          <div className="hero-kicker"><span className="kicker-spark"><Sparkles size={14} /></span> ИЗКУСТВЕН ИНТЕЛЕКТ · ЛОКАЛНА ОБРАБОТКА</div>
          <h1>Виж изражението.<br /><span>Разбери сигнала.</span></h1>
          <p>Изследвай как изкуственият интелект разпознава видими лицеви изражения — в реално време или от снимка.</p>
          <div className="hero-actions">
            <Link to="/live" className="button button-primary"><Camera size={17} /> Стартирай камерата <ArrowRight size={16} /></Link>
            <Link to="/image" className="button button-secondary"><ImagePlus size={17} /> Качи снимка</Link>
          </div>
          <div className="hero-assurance"><ShieldCheck size={15} /><span>Без съхранение и изпращане на изображения</span><span className="assurance-divider">·</span><span>Безплатно</span></div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="visual-orbit orbit-outer" /><div className="visual-orbit orbit-inner" />
          <div className="face-card">
            <div className="face-card-top"><span className="live-tag"><i /> ИЛЮСТРАЦИЯ</span><span className="face-id">СХЕМА</span></div>
            <div className="face-art">
              <div className="face-halo" /><div className="face-shape">
                <div className="face-hair" /><div className="face-ear left" /><div className="face-ear right" />
                <div className="face-eye eye-left" /><div className="face-eye eye-right" /><div className="face-brow brow-left" /><div className="face-brow brow-right" />
                <div className="face-nose" /><div className="face-mouth" />
                <i className="face-dot dot-1" /><i className="face-dot dot-2" /><i className="face-dot dot-3" /><i className="face-dot dot-4" /><i className="face-dot dot-5" /><i className="face-dot dot-6" /><i className="face-dot dot-7" />
              </div>
              <div className="scan-corner corner-tl" /><div className="scan-corner corner-tr" /><div className="scan-corner corner-bl" /><div className="scan-corner corner-br" />
              <div className="scan-line" />
            </div>
            <div className="face-card-bottom"><div><span className="face-caption">СХЕМА НА СКАНИРАНЕ</span><strong><ScanFace size={13} /> Лицеви точки</strong></div><div className="face-confidence"><BrainCircuit size={19} /></div></div>
          </div>
          <div className="float-chip chip-face"><ScanFace size={17} /><span>Лицеви точки</span><i /></div>
          <div className="float-chip chip-ai"><BrainCircuit size={17} /><span>Локален AI</span></div>
          <div className="visual-label label-top"><Target size={14} /> 68 ключови точки</div>
          <div className="visual-label label-bottom"><Eye size={14} /> Анализ в браузъра</div>
        </div>
        <div className="hero-scroll"><ArrowDownRight size={15} /> РАЗГЛЕДАЙ ПЛАТФОРМАТА</div>
      </section>

      <section className="feature-section">
        <div className="section-intro"><div><div className="eyebrow">ЕДНА ПЛАТФОРМА, ДВА НАЧИНА</div><h2>Започни своето изследване</h2></div><p>Избери как да анализираш видимите изражения.</p></div>
        <div className="feature-grid">{features.map(({ icon: Icon, title, text, color }) => <article className="feature-card" key={title}><div className={`feature-icon ${color}`}><Icon size={20} /></div><h3>{title}</h3><p>{text}</p><span className="feature-arrow"><ArrowRight size={17} /></span></article>)}</div>
      </section>

      <section className="how-section">
        <div className="how-copy"><div className="eyebrow">КАК РАБОТИ</div><h2>AI, който работи<br />там, където си ти.</h2><p>Предварително обучен модел анализира изображението директно в браузъра. Той открива лице, разглежда характерни точки и оценява вероятностите за седем видими изражения.</p><div className="how-points"><span><span className="online-dot" /> Без външни API услуги</span><span><span className="online-dot" /> Без качване в облак</span><span><span className="online-dot" /> Резултатът е демонстрационна оценка</span></div></div>
        <div className="how-steps"><div className="how-step"><span>01</span><div><strong>Избери източник</strong><p>Камерата или снимка от устройството.</p></div></div><div className="how-step"><span>02</span><div><strong>Моделът анализира</strong><p>Локално открива лице и видими точки.</p></div></div><div className="how-step"><span>03</span><div><strong>Виж оценките</strong><p>Седем изражения с вероятност в проценти.</p></div></div></div>
      </section>
      <footer className="home-footer"><div className="footer-brand"><div className="brand-mark"><ScanFace size={19} /></div><strong>EmotionLens AI</strong></div><span>Училищен проект · Демонстрация на машинно обучение</span><span className="footer-disclaimer"><ShieldCheck size={14} /> Не определя действителното емоционално състояние</span></footer>
    </div>
  );
}
