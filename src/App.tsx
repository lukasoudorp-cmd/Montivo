import { useState } from 'react';
import SkiScene from './scene/SkiScene';

export default function App() {
  const [showRuns, setShowRuns] = useState(true);
  const [showLifts, setShowLifts] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [sceneStatus, setSceneStatus] = useState('Gegevens worden geladen…');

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
            <div className="status-copy"><strong>Kaartstatus</strong><small>{sceneStatus}</small></div>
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
              <span className="layer-symbol label-symbol">T</span><span className="layer-name">Namen</span><span className={showLabels ? 'switch on' : 'switch'} />
            </button>
          </div>

          <div className="panel-section info-section">
            <div className="section-title">BEDIENING <span>02</span></div>
            <div className="hint"><span className="hint-key">SLEPEN</span> Rondkijken</div>
            <div className="hint"><span className="hint-key">SCROLL</span> In- en uitzoomen</div>
            <div className="hint"><span className="hint-key">TWEE VINGERS</span> Zoomen en verschuiven</div>
          </div>
          <div className="sidebar-footer"><span className="footer-dot" /> MONTIVO BUILD 0.2.0 <span className="footer-spacer" /> DATA PREVIEW</div>
        </aside>

        <section className="scene-panel">
          <div className="scene-heading">
            <div><span className="eyebrow">INTERACTIEVE VERKENNING</span><h2>Explore the mountain<span>.</span></h2></div>
            <div className="scene-coordinate">47°20′43.5″ N&nbsp; 10°01′39.4″ E <span>BERGSTATION</span></div>
          </div>
          <div className="scene-frame">
            <SkiScene showRuns={showRuns} showLifts={showLifts} showLabels={showLabels} onStatus={setSceneStatus} />
            <div className="scene-tag"><span className="live-dot" /> 3D VIEW</div>
            <div className="compass"><span>N</span><div className="compass-arrow">▲</div></div>
            <div className="scene-caption"><strong>DIEDAMSKOPF</strong><span>TERREINMODEL · BRONNEN WORDEN GELADEN</span></div>
          </div>
          <div className="bottom-strip">
            <div><span className="strip-label">WERKGEBIED</span><strong>Au-Schoppernau</strong></div>
            <div><span className="strip-label">HOOGTEDATA</span><strong>AWS Terrain Tiles</strong></div>
            <div><span className="strip-label">PISTES & LIFTEN</span><strong>OpenStreetMap</strong></div>
            <div className="strip-note">Gegevens kunnen onvolledig zijn.</div>
          </div>
          <div className="attribution">
            Hoogte: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noreferrer">AWS Terrain Tiles / Mapzen</a> (Oostenrijks DGM) ·
            Pistes en liften: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap-bijdragers</a> (ODbL).
          </div>
        </section>
      </section>
    </main>
  );
}