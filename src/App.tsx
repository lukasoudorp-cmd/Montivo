import { useState } from 'react';
import SkiScene from './scene/SkiScene';

export default function App() {
  const [showRuns, setShowRuns] = useState(true);
  const [showLifts, setShowLifts] = useState(true);
  const [showLabels, setShowLabels] = useState(true);

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Montivo home">
          <span className="brand-mark">M</span>
          <span>MONTIVO</span>
        </a>
        <div className="topbar-center"><span className="live-dot" /> 3D SKI WORLD <span className="topbar-divider">/</span> ALPHA</div>
        <div className="topbar-right">AUSTRIA <span className="topbar-divider">·</span> VORARLBERG</div>
      </header>

      <section className="workspace">
        <aside className="sidebar">
          <div className="eyebrow">SKIGEBIED · OOSTENRIJK</div>
          <h1>Diedamskopf</h1>
          <p className="location">Au-Schoppernau <span>·</span> Vorarlberg</p>
          <div className="status-card">
            <div className="status-icon">△</div>
            <div><strong>3D terrein-preview</strong><small>Conceptmodel · geen live pistegegevens</small></div>
          </div>

          <div className="panel-section">
            <div className="section-title">KAARTLAGEN <span>01</span></div>
            <button className="layer-row" onClick={() => setShowRuns(!showRuns)} aria-pressed={showRuns}>
              <span className="layer-symbol piste-symbol">⌁</span><span className="layer-name">Skipistes</span><span className={showRuns ? 'switch on' : 'switch'} />
            </button>
            <button className="layer-row" onClick={() => setShowLifts(!showLifts)} aria-pressed={showLifts}>
              <span className="layer-symbol lift-symbol">↗</span><span className="layer-name">Liften</span><span className={showLifts ? 'switch on' : 'switch'} />
            </button>
            <button className="layer-row" onClick={() => setShowLabels(!showLabels)} aria-pressed={showLabels}>
              <span className="layer-symbol label-symbol">T</span><span className="layer-name">Terreinlabels</span><span className={showLabels ? 'switch on' : 'switch'} />
            </button>
          </div>

          <div className="panel-section info-section">
            <div className="section-title">BEDIENING <span>02</span></div>
            <div className="hint"><span className="hint-key">SLEPEN</span> Rondkijken</div>
            <div className="hint"><span className="hint-key">SCROLL</span> In- en uitzoomen</div>
            <div className="hint"><span className="hint-key">RECHTS</span> Verschuiven</div>
          </div>
          <div className="sidebar-footer"><span className="footer-dot" /> MONTIVO BUILD 0.1.0 <span className="footer-spacer" /> PRE-ALPHA</div>
        </aside>

        <section className="scene-panel">
          <div className="scene-heading">
            <div><span className="eyebrow">INTERACTIEVE VERKENNING</span><h2>Explore the mountain<span>.</span></h2></div>
            <div className="scene-coordinate">47°19′ N&nbsp; 10°00′ E <span>APPROX.</span></div>
          </div>
          <div className="scene-frame">
            <SkiScene showRuns={showRuns} showLifts={showLifts} showLabels={showLabels} />
            <div className="scene-tag"><span className="live-dot" /> 3D VIEW</div>
            <div className="compass"><span>N</span><div className="compass-arrow">▲</div></div>
            <div className="scene-caption"><strong>DIEDAMSKOPF</strong><span>SCHEMATISCHE BERGWEERGAVE</span></div>
          </div>
          <div className="bottom-strip">
            <div><span className="strip-label">WERKGEBIED</span><strong>Au-Schoppernau</strong></div>
            <div><span className="strip-label">WEERGAVE</span><strong>3D terrein</strong></div>
            <div><span className="strip-label">DATASTATUS</span><strong className="pending">Echte data volgt</strong></div>
            <div className="strip-note">Gebouwd om stap voor stap uit te breiden.</div>
          </div>
        </section>
      </section>
    </main>
  );
}