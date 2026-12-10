import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import codebase from '../data/codebase.json';
import prsData from '../data/prs.json';
import { PACKAGE_ROLES, PR_NOTES } from '../content.js';
import CodeEditor from '../components/CodeEditor.jsx';
import { docUrl } from '../links.js';

const GH = 'https://github.com/checkstyle/checkstyle/blob/master/';
const SWEEP = 20; // PRs changing more main files than this count as wide docs/cleanup PRs
const COL = { base: '#d2d2cc', sweep: '#9e9e97', merged: '#f5c518', open: '#55554f', sel: '#0e0e0e', dim: '#ecece8', hub: '#1d1d1b', line: '#cfcfc9' };
const KIND_LABEL = { merged: 'Changed by my merged PR', open: 'Changed by my open PR', sweep: 'Touched by a wide PR', base: 'Not touched yet' };

// ---------- 3D icon shapes (shared by every node, so the first render stays fast) ----------
// A .java document: a page with a folded top-right corner.
const PAGE_W = 0.8, PAGE_H = 1, FOLD = 0.26, PAGE_D = 0.08;
const FILE_GEO = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(PAGE_W, 0); s.lineTo(PAGE_W, PAGE_H - FOLD); s.lineTo(PAGE_W - FOLD, PAGE_H); s.lineTo(0, PAGE_H); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: PAGE_D, bevelEnabled: false });
  g.translate(-PAGE_W / 2, -PAGE_H / 2, -PAGE_D / 2);
  return g;
})();
const FOLD_GEO = (() => {
  const s = new THREE.Shape();
  s.moveTo(PAGE_W - FOLD, PAGE_H); s.lineTo(PAGE_W - FOLD, PAGE_H - FOLD); s.lineTo(PAGE_W, PAGE_H - FOLD); s.closePath();
  const g = new THREE.ShapeGeometry(s);
  g.translate(-PAGE_W / 2, -PAGE_H / 2, PAGE_D / 2 + 0.002);
  return g;
})();
// Page face: text lines and a "J" badge, tinted by the material colour.
const PAGE_TEX = (() => {
  const c = document.createElement('canvas'); c.width = 160; c.height = 200;
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 160, 200);
  x.fillStyle = '#9b9b95';
  [[22, 70, 92], [22, 92, 116], [22, 114, 80], [22, 136, 110], [22, 158, 64]].forEach(([l, y, w]) => x.fillRect(l, y, w, 9));
  x.fillStyle = '#1d1d1b'; x.fillRect(22, 22, 34, 34);
  x.fillStyle = '#ffffff'; x.font = 'bold 26px Helvetica, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('J', 39, 41);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.repeat.set(1 / PAGE_W, 1 / PAGE_H); // extrude UVs are in shape units
  return t;
})();
// A folder with a tab, for packages.
const FOLDER_GEO = (() => {
  const W = 1.5, H = 1.05, T = 0.2;
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(W, 0); s.lineTo(W, H); s.lineTo(W * 0.5, H); s.lineTo(W * 0.42, H + T); s.lineTo(0, H + T); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 });
  g.translate(-W / 2, -(H + T) / 2, -0.15);
  return g;
})();
const FOLDER_FRONT_GEO = (() => {
  const g = new THREE.BoxGeometry(1.5, 0.82, 0.06);
  g.translate(0, -0.2, 0.2);
  return g;
})();

// The path one Checkstyle run takes through the code.
const PIPELINE = ['Main', 'ConfigurationLoader', 'PackageObjectFactory', 'Checker', 'TreeWalker', 'JavaParser', 'JavaAstVisitor', 'AbstractCheck', 'SuppressionFilter', 'DefaultLogger'];

// ---------- data + layout ----------
function useModel() {
  return useMemo(() => {
    const touch = {};
    for (const p of prsData.prs) {
      if (p.repo !== 'checkstyle/checkstyle') continue;
      const mains = p.files.filter((f) => f.path.startsWith('src/main/java/'));
      for (const f of mains) (touch[f.path] ||= []).push({ ...p, sweep: mains.length > SWEEP });
    }
    const groups = {};
    for (const f of codebase.files) {
      const prs = touch[f.path] || [];
      const focused = prs.filter((p) => !p.sweep);
      const kind = focused.some((p) => p.state === 'open') ? 'open' : focused.length ? 'merged' : prs.length ? 'sweep' : 'base';
      (groups[f.pkg] ||= []).push({ ...f, prs, kind });
    }
    const make = (names, radius, y) => names.map((pkg, i) => {
      const files = groups[pkg].sort((a, b) => b.loc - a.loc);
      const a = (i / names.length) * Math.PI * 2;
      const center = new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius);
      const r = 1.4 + Math.sqrt(files.length) * 0.62;
      const golden = Math.PI * (3 - Math.sqrt(5));
      files.forEach((f, k) => {
        const yy = files.length === 1 ? 0 : 1 - (k / (files.length - 1)) * 2;
        const rr = Math.sqrt(1 - yy * yy);
        f.pos = new THREE.Vector3(Math.cos(golden * k) * rr * r, yy * r, Math.sin(golden * k) * rr * r).add(center);
        f.size = 0.16 + Math.sqrt(f.loc) / 95;
      });
      const count = (k) => files.filter((f) => f.kind === k).length;
      return { pkg, files, center, r, engine: !pkg.startsWith('checks'), merged: count('merged'), open: count('open'), sweep: count('sweep') };
    });
    const names = Object.keys(groups);
    const engine = names.filter((n) => !n.startsWith('checks')).sort((a, b) => groups[b].length - groups[a].length);
    const checks = names.filter((n) => n.startsWith('checks')).sort((a, b) => groups[b].length - groups[a].length);
    const pkgs = [...make(engine, 15, 5), ...make(checks, 34, -3)];
    const files = pkgs.flatMap((p) => p.files);
    const byName = Object.fromEntries(files.map((f) => [f.name, f]));
    return { pkgs, files, byName };
  }, []);
}

// ---------- 3D pieces ----------
function Label({ text, position, size = 0.7, color = '#1d1d1b', bg = 'rgba(255,255,255,0.94)' }) {
  const { map, aspect } = useMemo(() => {
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');
    const font = '600 44px Helvetica, Arial, sans-serif';
    ctx.font = font;
    const w = Math.ceil(ctx.measureText(text).width) + 28;
    c.width = w; c.height = 64;
    ctx.font = font;
    ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(0, 0, w, 64, 12); ctx.fill();
    ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.fillText(text, 14, 34);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { map: t, aspect: w / 64 };
  }, [text, color, bg]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <sprite position={position} scale={[size * aspect, size, 1]} renderOrder={10}>
      <spriteMaterial map={map} depthTest={false} transparent />
    </sprite>
  );
}

function Links({ pkgs, focus }) {
  const geo = useMemo(() => {
    const pts = [];
    for (const p of pkgs) {
      pts.push(0, 0, 0, p.center.x, p.center.y, p.center.z);
      if (focus && focus !== p.pkg) continue;
      for (const f of p.files) pts.push(p.center.x, p.center.y, p.center.z, f.pos.x, f.pos.y, f.pos.z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, [pkgs, focus]);
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial color={COL.line} transparent opacity={0.55} />
    </lineSegments>
  );
}

function Pipeline({ byName }) {
  const nodes = PIPELINE.map((n) => byName[n]).filter(Boolean);
  const tubes = useMemo(() => nodes.slice(1).map((b, i) => {
    const a = nodes[i].pos, mid = a.clone().add(b.pos).multiplyScalar(0.5);
    mid.y += 3 + a.distanceTo(b.pos) * 0.15;
    return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b.pos), 40, 0.09, 8, false);
  }), [nodes]);
  return (
    <>
      {tubes.map((g, i) => <mesh key={i} geometry={g}><meshBasicMaterial color="#e0b000" /></mesh>)}
      {nodes.map((f, i) => (
        <Label key={f.name} text={`${i + 1}. ${f.name}`} size={0.62} color="#f5c518" bg="rgba(14,14,14,0.95)"
          position={[f.pos.x, f.pos.y + f.size + 0.9, f.pos.z]} />
      ))}
    </>
  );
}

// Smoothly moves the camera to a goal; any user drag cancels it.
function CameraRig({ goal }) {
  const { camera, controls, invalidate } = useThree();
  const active = useRef(false);
  useEffect(() => { if (goal) { active.current = true; invalidate(); } }, [goal, invalidate]);
  // Render-on-demand can lose the first frame while the canvas settles its size: redraw a few times after mount.
  useEffect(() => {
    const ids = [50, 300, 1000, 2500].map((ms) => setTimeout(invalidate, ms));
    const onResize = () => invalidate();
    window.addEventListener('resize', onResize);
    return () => { ids.forEach(clearTimeout); window.removeEventListener('resize', onResize); };
  }, [invalidate]);
  useEffect(() => {
    if (!controls) return;
    const stop = () => { active.current = false; };
    controls.addEventListener('start', stop);
    return () => controls.removeEventListener('start', stop);
  }, [controls]);
  useFrame(() => {
    if (!active.current || !goal || !controls) return;
    camera.position.lerp(goal.pos, 0.08);
    controls.target.lerp(goal.target, 0.08);
    controls.update();
    if (camera.position.distanceTo(goal.pos) < 0.05) active.current = false;
    else invalidate(); // keep frames coming only while the camera is moving
  });
  return null;
}

// One .java file: a page icon that always turns to face the camera.
function FileNode({ f, color, big, onPick, onOpen, onHover }) {
  const s = (big ? 1.6 : 1) * f.size * 1.9;
  return (
    <Billboard position={f.pos}>
      <group scale={s}
        onClick={(e) => { e.stopPropagation(); onPick(f); }}
        onDoubleClick={(e) => { e.stopPropagation(); onOpen(f); }}
        onPointerOver={(e) => { e.stopPropagation(); onHover(f); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { onHover(null); document.body.style.cursor = ''; }}>
        <mesh geometry={FILE_GEO}>
          <meshStandardMaterial attach="material-0" color={color} map={PAGE_TEX} roughness={0.6} />
          <meshStandardMaterial attach="material-1" color={color} roughness={0.6} />
        </mesh>
        <mesh geometry={FOLD_GEO}>
          <meshBasicMaterial color="#ffffff" transparent opacity={0.55} />
        </mesh>
      </group>
    </Billboard>
  );
}

// A package: a folder icon facing the camera.
function FolderNode({ position, color, scale = 1, onClick }) {
  return (
    <Billboard position={position}>
      <group scale={scale} onClick={onClick}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = ''; }}>
        <mesh geometry={FOLDER_GEO}><meshStandardMaterial color={color} roughness={0.5} /></mesh>
        <mesh geometry={FOLDER_FRONT_GEO}><meshStandardMaterial color={new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.25)} roughness={0.5} /></mesh>
      </group>
    </Billboard>
  );
}

// ---------- page ----------
export default function City() {
  const { pkgs, files, byName } = useModel();
  const [sel, setSel] = useState(null);
  const [focus, setFocus] = useState(null);
  const [hover, setHover] = useState(null);
  const [mode, setMode] = useState('all');
  const [pipeline, setPipeline] = useState(false);
  const [q, setQ] = useState('');
  const [mouse, setMouse] = useState([0, 0]);
  const [goal, setGoal] = useState(null);
  const [tabs, setTabs] = useState([]); // files open in the code viewer
  const [activeTab, setActiveTab] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const openFile = (f) => {
    setTabs((t) => (t.some((x) => x.path === f.path) ? t : [...t, f]));
    setActiveTab(f.path); setEditorOpen(true); setSel(f);
  };
  const closeTab = (path) => {
    setTabs((t) => {
      const i = t.findIndex((x) => x.path === path);
      const next = t.filter((x) => x.path !== path);
      if (path === activeTab) setActiveTab(next[Math.max(0, i - 1)]?.path || null);
      if (next.length === 0) setEditorOpen(false);
      return next;
    });
  };

  const home = () => ({ pos: new THREE.Vector3(0, 62, 88), target: new THREE.Vector3(0, 0, 0) });
  const flyTo = (center, dist) => {
    const dir = center.clone().setY(0).normalize();
    if (dir.lengthSq() === 0) dir.set(0, 0, 1);
    setGoal({ pos: center.clone().add(dir.multiplyScalar(dist)).add(new THREE.Vector3(0, dist * 0.55, 0)), target: center.clone() });
  };
  const pickPkg = (p) => { setFocus(p.pkg); setSel(null); flyTo(p.center, p.r * 3 + 6); };
  const pickFile = (f) => {
    const p = pkgs.find((x) => x.pkg === f.pkg);
    setFocus(f.pkg); setSel(f); flyTo(p.center, p.r * 3 + 6);
  };
  useEffect(() => {
    const name = sessionStorage.getItem('focusFile');
    if (name && byName[name]) { sessionStorage.removeItem('focusFile'); pickFile(byName[name]); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const reset = () => { setFocus(null); setSel(null); setGoal(home()); };

  const isDim = (f) => (focus && f.pkg !== focus)
    || (mode === 'mine' && !(f.kind === 'merged' || f.kind === 'open'))
    || (mode === 'untouched' && f.kind !== 'base');

  const results = q.trim().length < 2 ? [] : files.filter((f) => f.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 12);
  const focusPkg = pkgs.find((p) => p.pkg === focus);
  const mineCount = files.filter((f) => f.kind === 'merged' || f.kind === 'open').length;

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !editorOpen) reset(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const PkgRow = ({ p }) => {
    const n = p.files.length;
    return (
      <button className={'pkgrow' + (focus === p.pkg ? ' on' : '')} onClick={() => pickPkg(p)}>
        <div className="top"><span>{p.pkg}</span><span>{p.merged + p.open > 0 ? `${p.merged + p.open}/` : ''}{n}</span></div>
        <div className="bar">
          <i style={{ width: `${(p.merged / n) * 100}%`, background: COL.merged }} />
          <i style={{ width: `${(p.open / n) * 100}%`, background: COL.open }} />
          <i style={{ width: `${(p.sweep / n) * 100}%`, background: COL.sweep }} />
        </div>
      </button>
    );
  };

  return (
    <div className="explorer">
      {/* left: search + packages */}
      <aside className="pkgbar">
        <div className="search">
          <input type="text" placeholder="Search a file, e.g. TreeWalker" value={q} onChange={(e) => setQ(e.target.value)} />
          {results.length > 0 && (
            <div className="results">
              {results.map((f) => (
                <button key={f.path} onClick={() => { pickFile(f); setQ(''); }}>
                  <span className="sw" style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: COL[f.kind], marginRight: 6 }} />
                  {f.name}<small>{f.pkg} · {f.loc} lines</small>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="filters">
          {[['all', 'All files'], ['mine', `Mine (${mineCount})`], ['untouched', 'Untouched']].map(([k, l]) => (
            <button key={k} className={'seg' + (mode === k ? ' on' : '')} onClick={() => setMode(k)}>{l}</button>
          ))}
        </div>
        <div className="pkglist">
          <div className="total"><b>{files.length}</b> files in <b>{pkgs.length}</b> packages</div>
          <div className="group-label">Engine (inner ring) <span>{pkgs.filter((p) => p.engine).reduce((n, p) => n + p.files.length, 0)} files</span></div>
          {pkgs.filter((p) => p.engine).map((p) => <PkgRow key={p.pkg} p={p} />)}
          <div className="group-label">Checks (outer ring) <span>{pkgs.filter((p) => !p.engine).reduce((n, p) => n + p.files.length, 0)} files</span></div>
          {pkgs.filter((p) => !p.engine).map((p) => <PkgRow key={p.pkg} p={p} />)}
        </div>
      </aside>

      {/* middle: 3D */}
      <div className="stage" onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setMouse([e.clientX - r.left, e.clientY - r.top]); }}>
        <Canvas camera={{ position: [0, 62, 88], fov: 45 }} onPointerMissed={() => setSel(null)} dpr={[1, 1.5]} frameloop="demand" gl={{ preserveDrawingBuffer: true, antialias: true }}>
          <ambientLight intensity={0.85} />
          <directionalLight position={[30, 60, 30]} intensity={1.0} />
          <FolderNode position={[0, 0, 0]} color="#f5c518" scale={1.8} onClick={(e) => { e.stopPropagation(); reset(); }} />
          <Label text="checkstyle" position={[0, 2.6, 0]} size={1.1} color="#f5c518" bg="rgba(14,14,14,0.95)" />
          <Links pkgs={pkgs} focus={focus} />
          {pkgs.map((p) => (
            <group key={p.pkg}>
              <FolderNode position={p.center} color={!focus || focus === p.pkg ? COL.hub : '#cfcfc9'}
                scale={focus === p.pkg ? 1.1 : 0.9} onClick={(e) => { e.stopPropagation(); pickPkg(p); }} />
              <mesh position={p.center}>
                <sphereGeometry args={[p.r + 0.4, 24, 18]} />
                <meshBasicMaterial color={COL.hub} transparent opacity={focus === p.pkg ? 0.06 : 0.025} depthWrite={false} />
              </mesh>
              <Label text={`${p.pkg} · ${p.files.length}`} position={[p.center.x, p.center.y + p.r + 1.2, p.center.z]}
                size={focus === p.pkg ? 1.0 : 1.15} color={!focus || focus === p.pkg ? '#1d1d1b' : '#a3a39d'} />
            </group>
          ))}
          {files.map((f) => (
            <FileNode key={f.path} f={f} big={sel?.path === f.path || hover?.path === f.path}
              color={sel?.path === f.path ? COL.sel : isDim(f) ? COL.dim : COL[f.kind]}
              onPick={pickFile} onOpen={openFile} onHover={setHover} />
          ))}
          {focusPkg && focusPkg.files.length <= 80 && focusPkg.files.map((f) => (
            <Label key={'l' + f.path} text={f.name} size={0.42} position={[f.pos.x, f.pos.y + f.size * 1.9 + 0.5, f.pos.z]} />
          ))}
          {pipeline && <Pipeline byName={byName} />}
          <CameraRig goal={goal} />
          <OrbitControls makeDefault enableDamping dampingFactor={0.08} maxDistance={140} minDistance={4} />
        </Canvas>

        <div className="toolbar">
          <button className="tbtn" onClick={reset}>⟲ Reset view</button>
          <button className={'tbtn' + (pipeline ? ' on' : '')} onClick={() => setPipeline(!pipeline)}>▶ Show how a run flows</button>
          {focus && <span className="crumbs"><a href="#city" onClick={(e) => { e.preventDefault(); reset(); }}>checkstyle</a> / <b>{focus}</b>{sel ? <> / {sel.name}</> : null}</span>}
        </div>
        <div className="legend2">
          {Object.entries(KIND_LABEL).map(([k, l]) => <span key={k}><span className="sw" style={{ background: COL[k] }} />{l}</span>)}
        </div>
        <div className="hint">Drag to spin, scroll to zoom, double-click a file to open it. Esc resets.</div>
        {editorOpen && tabs.length > 0 && (
          <CodeEditor tabs={tabs} active={activeTab} onActivate={setActiveTab} onClose={closeTab}
            onExit={() => setEditorOpen(false)} repoDir={__REPO_DIR__} />
        )}
        {!editorOpen && tabs.length > 0 && (
          <button className="tbtn" style={{ position: 'absolute', right: 12, top: 44, zIndex: 20 }} onClick={() => setEditorOpen(true)}>
            ▤ Open editor ({tabs.length})
          </button>
        )}
        {hover && !sel && <div className="tip" style={{ left: mouse[0], top: mouse[1] }}>{hover.name} · {hover.loc} lines</div>}
      </div>

      {/* right: details */}
      <aside className={'detail' + (sel || focusPkg ? '' : ' idle')}>
        {(sel || focusPkg) && <button className="close" title="Close (Esc)" onClick={reset}>×</button>}
        {sel ? <FileDetail f={sel} onOpen={() => openFile(sel)} onPkg={() => pickPkg(pkgs.find((p) => p.pkg === sel.pkg))} />
          : focusPkg ? <PkgDetail p={focusPkg} onFile={pickFile} />
          : <Intro files={files} pkgs={pkgs} mineCount={mineCount} onPkg={pickPkg} />}
      </aside>
    </div>
  );
}

function Status({ kind }) {
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><span style={{ width: 9, height: 9, borderRadius: '50%', background: COL[kind] }} />{KIND_LABEL[kind]}</span>;
}

function FileDetail({ f, onPkg, onOpen }) {
  return (
    <>
      <h3>{f.name}</h3>
      <div className="path">{f.path.replace('src/main/java/com/puppycrawl/tools/checkstyle/', '…/')}</div>
      <div className="kv"><span>{f.loc} lines</span><span>package <button className="filelink" onClick={onPkg}>{f.pkg}</button></span></div>
      <Status kind={f.kind} />
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '12px 0 0' }}>
        <button className="openbtn" onClick={onOpen}>&lt;/&gt; Open file</button>
        {__REPO_DIR__ && <a href={`vscode://file${__REPO_DIR__}/${f.path}`} style={{ fontSize: 13 }}>Open in VS Code</a>}
      </div>
      <div className="sec">What it does</div>
      <p style={{ margin: 0 }}>{f.about || f.desc || <span className="empty">No class Javadoc.</span>}</p>
      <div className="sec">What this package is for</div>
      <p style={{ margin: 0, fontSize: 13 }}>{PACKAGE_ROLES[f.pkg] || '—'}</p>
      <div className="sec">Open</div>
      <ul>
        {f.doc && <li><a href={docUrl(f.doc)} target="_blank" rel="noreferrer">Docs on checkstyle.org ↗</a></li>}
        <li><a href={GH + f.path} target="_blank" rel="noreferrer">Source on GitHub ↗</a></li>
        {f.test ? <li><a href={GH + f.test} target="_blank" rel="noreferrer">{f.test.split('/').pop()} ↗</a></li> : <li className="empty">No matching *Test class</li>}
      </ul>
      <div className="sec">My PRs that changed it ({f.prs.length})</div>
      {f.prs.length === 0 ? <p className="empty" style={{ margin: 0 }}>None yet.</p> : (
        <ul>
          {f.prs.map((p) => (
            <li key={p.number}>
              <span className={'badge ' + p.state}>{p.state}</span>{' '}
              <a href={p.url} target="_blank" rel="noreferrer">#{p.number}</a>{' '}
              {p.title.replace(/^Issue #\d+:\s*/, '')}
              <div style={{ color: '#777', fontSize: 12 }}>{(PR_NOTES[`${p.repo}#${p.number}`] || [''])[0]}{p.sweep ? ' · wide PR' : ''}</div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function PkgDetail({ p, onFile }) {
  const mine = p.merged + p.open;
  return (
    <>
      <h3>{p.pkg}</h3>
      <div className="kv"><span>{p.files.length} files</span><span>{p.files.reduce((s, f) => s + f.loc, 0).toLocaleString()} lines</span><span>{mine} changed by me</span></div>
      <p style={{ fontSize: 13 }}>{PACKAGE_ROLES[p.pkg] || '—'}</p>
      <div className="sec">Files (largest first)</div>
      <ul>
        {p.files.map((f) => (
          <li key={f.path} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: COL[f.kind], flex: 'none' }} />
            <button className="filelink" onClick={() => onFile(f)}>{f.name}</button>
            <span style={{ marginLeft: 'auto', color: '#999', fontSize: 12 }}>{f.loc}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function Intro({ files, pkgs, mineCount, onPkg }) {
  const touched = pkgs.filter((p) => p.merged + p.open > 0).sort((a, b) => (b.merged + b.open) - (a.merged + a.open));
  return (
    <>
      <h3>Checkstyle's code as a map</h3>
      <p style={{ fontSize: 13 }}>
        The yellow folder in the middle is the project. The dark folders around it are packages. The engine sits in
        the inner ring and the checks are out on the outer ring. Every page is one <code>.java</code> file (bigger
        page, longer file), and the yellow ones are files I've worked on.
      </p>
      <div className="kv"><span>{files.length} files</span><span>{pkgs.length} packages</span><span>{mineCount} changed by me</span></div>
      <div className="sec">Things to try</div>
      <ul>
        <li>Hit <b>▶ Show how a run flows</b> to see the path a file takes through the code.</li>
        <li>Click <b>Mine</b> on the left to only show what I've touched.</li>
        <li>Search <code>FinalPatternVariable</code> to find the check I wrote.</li>
        <li>Double-click a page to open its code.</li>
      </ul>
      <div className="sec">Packages I've worked in</div>
      <ul>
        {touched.map((p) => (
          <li key={p.pkg} style={{ display: 'flex' }}>
            <button className="filelink" onClick={() => onPkg(p)}>{p.pkg}</button>
            <span style={{ marginLeft: 'auto', color: '#777', fontSize: 12 }}>{p.merged + p.open} of {p.files.length}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
