import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, useTexture } from '@react-three/drei';
import { T, EN } from '../i18n/site';

export interface DaniloLocation {
  city: string;
  country: string;
  lat: number;
  lng: number;
}

/**
 * Posizione di default di Danilo (Campobasso).
 * In futuro può essere aggiornata automaticamente da un endpoint API / Cloudflare KV.
 */
export const DEFAULT_DANILO_LOCATION: DaniloLocation = {
  city: 'Campobasso',
  country: 'Italia',
  lat: 41.5603,
  lng: 14.6627,
};

type SendPhase = 'idle' | 'origami' | 'position' | 'flying' | 'landed';

function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Lerp between angles along the shortest arc, so the globe never spins extra full turns. */
function lerpAngle(a: number, b: number, t: number) {
  const TAU = Math.PI * 2;
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  else if (d < -Math.PI) d += TAU;
  return a + d * Math.min(1, t);
}

function clamp01(t: number) {
  return Math.max(0, Math.min(1, t));
}

function makeTriGeometry(pts: number[]) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3));
  g.computeVertexNormals();
  return g;
}

/**
 * True 3D Origami Folding Sheet -> Classic Sleek Dart Paper Airplane.
 * Coordinate convention:
 *   +Z = sharp nose tip
 *   -Z = tail
 *   ±X = swept delta wings
 *   +Y = top of wings (faces sky / away from Earth)
 *   -Y = V-shaped fuselage keel (faces Earth)
 */
function OrigamiPaperPlane({ foldRef }: { foldRef: React.MutableRefObject<number> }) {
  const leftHalfRef = useRef<THREE.Group>(null);
  const rightHalfRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Group>(null);
  const rightWingRef = useRef<THREE.Group>(null);
  const leftFlapRef = useRef<THREE.Group>(null);
  const rightFlapRef = useRef<THREE.Group>(null);

  // Morphable wing/keel geometries so the sheet tapers cleanly from a rectangle into a classic dart!
  const refs = useMemo(() => {
    const K = 0.085; // half-keel width (deeper, more readable fuselage fold)
    const W = 0.38; // outer wing span per side
    const ZN = 0.56; // sharp nose tip (+Z)
    const ZT = -0.36; // tail (-Z)

    // Left keel strip (tapers at nose, clean underside fuselage when folded)
    const leftKeel = makeTriGeometry([
      0, 0, ZN,
      -K, 0, ZT,
      0, 0, ZT,
      0, 0, ZN,
      -K, 0, ZN * 0.72,
      -K, 0, ZT,
    ]);
    const rightKeel = makeTriGeometry([
      0, 0, ZN,
      0, 0, ZT,
      K, 0, ZT,
      0, 0, ZN,
      K, 0, ZT,
      K, 0, ZN * 0.72,
    ]);

    // Sleek classic delta dart wing (local to leftWingRef at x = -K):
    // Sharp swept leading edge from nose (0, ZN) -> wingtip (-W, ZT) -> tail inner (0, ZT)
    const leftWing = makeTriGeometry([
      0, 0, ZN,
      -W, 0, ZT,
      0, 0, ZT,
    ]);
    const rightWing = makeTriGeometry([
      0, 0, ZN,
      0, 0, ZT,
      W, 0, ZT,
    ]);

    // Outer top-corner flaps that start flat (making the initial shape a full rectangular postcard!)
    // and fold inward along the swept leading edge to reveal the razor-sharp dart silhouette!
    // Leading edge goes from (0, ZN) to (-W, ZT): dx = -W, dz = ZT - ZN = -0.92
    const edgeLen = Math.hypot(W, ZN - ZT);
    const leftFlap = makeTriGeometry([
      0, 0, 0,
      edgeLen, 0, 0,
      edgeLen * 0.22, 0, -W * 0.92,
    ]);
    const rightFlap = makeTriGeometry([
      0, 0, 0,
      -edgeLen * 0.22, 0, -W * 0.92,
      -edgeLen, 0, 0,
    ]);

    // Subtle airmail blue wing accent stripe
    const leftStripe = makeTriGeometry([
      -0.02, 0.0025, ZT + 0.09,
      -W * 0.82, 0.0025, ZT + 0.09,
      -W * 0.88, 0.0025, ZT + 0.03,
      -0.02, 0.0025, ZT + 0.09,
      -W * 0.88, 0.0025, ZT + 0.03,
      -0.02, 0.0025, ZT + 0.03,
    ]);
    const rightStripe = makeTriGeometry([
      0.02, 0.0025, ZT + 0.09,
      W * 0.88, 0.0025, ZT + 0.03,
      W * 0.82, 0.0025, ZT + 0.09,
      0.02, 0.0025, ZT + 0.09,
      0.02, 0.0025, ZT + 0.03,
      W * 0.88, 0.0025, ZT + 0.03,
    ]);

    // Exact angle of the swept leading edge from (0, ZN) -> (±W, ZT)
    const sweepAngle = Math.atan2(W, ZN - ZT); // ~0.354 rad (~20 deg)

    return {
      leftKeel,
      rightKeel,
      leftWing,
      rightWing,
      leftFlap,
      rightFlap,
      leftStripe,
      rightStripe,
      K,
      ZN,
      sweepAngle,
    };
  }, []);

  useFrame(() => {
    const f = clamp01(foldRef.current);
    // Stage 1 (0.00 -> 0.45): Fold outer paper corners inward along swept leading edge -> sharp dart triangle
    const flapT = easeInOutCubic(clamp01(f / 0.45));
    // Stage 2 (0.40 -> 0.92): Fold center spine down into deep V-keel & open wings with crisp +10deg dihedral
    const wingT = easeInOutCubic(clamp01((f - 0.40) / 0.52));

    if (leftFlapRef.current) leftFlapRef.current.rotation.x = flapT * (Math.PI * 0.97);
    if (rightFlapRef.current) rightFlapRef.current.rotation.x = flapT * (Math.PI * 0.97);

    // Positive Z on leftHalf folds left side DOWN (-Y) creating V-keel under +Y wings
    if (leftHalfRef.current) leftHalfRef.current.rotation.z = wingT * 1.28;
    if (rightHalfRef.current) rightHalfRef.current.rotation.z = -wingT * 1.28;

    // Wings fold back outward flat + slight positive dihedral (+0.16 rad) so it looks unmistakably like a real dart plane!
    if (leftWingRef.current) leftWingRef.current.rotation.z = -wingT * 1.14;
    if (rightWingRef.current) rightWingRef.current.rotation.z = wingT * 1.14;
  });

  const topMat = { color: '#F1F5F9', roughness: 0.55, metalness: 0, flatShading: true, side: THREE.DoubleSide };
  const keelMat = { color: '#94A3B8', roughness: 0.6, metalness: 0, flatShading: true, side: THREE.DoubleSide };

  return (
    <group>
      {/* LEFT HALF */}
      <group ref={leftHalfRef}>
        <mesh geometry={refs.leftKeel}>
          <meshStandardMaterial {...keelMat} />
          <Creases geometry={refs.leftKeel} color="#64748B" />
        </mesh>
        <group ref={leftWingRef} position={[-refs.K, 0, 0]}>
          <mesh geometry={refs.leftWing}>
            <meshStandardMaterial {...topMat} />
            <Creases geometry={refs.leftWing} />
          </mesh>
          <mesh geometry={refs.leftStripe}>
            <meshStandardMaterial color="#3B82F6" roughness={0.35} side={THREE.DoubleSide} />
          </mesh>
          {/* Hinge aligned exactly with the swept left leading edge */}
          <group position={[0, 0.002, refs.ZN]} rotation={[0, Math.PI / 2 + refs.sweepAngle, 0]}>
            <group ref={leftFlapRef}>
              <mesh geometry={refs.leftFlap}>
                <meshStandardMaterial color="#F8FAFC" roughness={0.32} metalness={0.04} side={THREE.DoubleSide} />
              </mesh>
            </group>
          </group>
        </group>
      </group>

      {/* RIGHT HALF */}
      <group ref={rightHalfRef}>
        <mesh geometry={refs.rightKeel}>
          <meshStandardMaterial {...keelMat} />
          <Creases geometry={refs.rightKeel} color="#64748B" />
        </mesh>
        <group ref={rightWingRef} position={[refs.K, 0, 0]}>
          <mesh geometry={refs.rightWing}>
            <meshStandardMaterial {...topMat} />
            <Creases geometry={refs.rightWing} />
          </mesh>
          <mesh geometry={refs.rightStripe}>
            <meshStandardMaterial color="#3B82F6" roughness={0.35} side={THREE.DoubleSide} />
          </mesh>
          {/* Mirror hinge aligned with the swept right leading edge */}
          <group position={[0, 0.002, refs.ZN]} rotation={[0, -(Math.PI / 2 + refs.sweepAngle), 0]}>
            <group ref={rightFlapRef}>
              <mesh geometry={refs.rightFlap}>
                <meshStandardMaterial color="#F8FAFC" roughness={0.32} metalness={0.04} side={THREE.DoubleSide} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

/** Crisp crease lines along the paper edges, so the folds read clearly even when small. */
function Creases({ geometry, color = '#94A3B8' }: { geometry: THREE.BufferGeometry; color?: string }) {
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry, 1), [geometry]);
  return (
    <lineSegments geometry={edges}>
      <lineBasicMaterial color={color} transparent opacity={0.85} />
    </lineSegments>
  );
}

/** Build an upright quaternion where +Z = forward flight direction and +Y = outward radial normal from globe */
function buildFlightQuaternion(forward: THREE.Vector3, radialUp: THREE.Vector3, outQuat: THREE.Quaternion) {
  const zAxis = forward.clone().normalize();
  const xAxis = new THREE.Vector3().crossVectors(radialUp, zAxis).normalize();
  if (xAxis.lengthSq() < 1e-6) xAxis.set(1, 0, 0);
  const yAxis = new THREE.Vector3().crossVectors(zAxis, xAxis).normalize();
  const m = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
  return outQuat.setFromRotationMatrix(m);
}

interface GlobeSceneProps {
  location: DaniloLocation;
  phase: SendPhase;
  foldProgressRef: React.MutableRefObject<number>;
  positionProgressRef: React.MutableRefObject<number>;
  flightProgressRef: React.MutableRefObject<number>;
}

/**
 * Canvas WebGL "gentile" con la memoria dei telefoni:
 *  - viene montato solo quando la sezione è vicina al viewport (niente 2° contesto WebGL + texture al load)
 *  - si mette in pausa (frameloop "never") appena esce dallo schermo o la tab è in background
 *  - DPR limitato e antialias spento su mobile
 *  - se il browser perde il contesto WebGL (tipico su iOS) lo ricrea invece di lasciare un riquadro vuoto
 */
function LazyGlobeCanvas({ children }: { children: React.ReactNode }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [epoch, setEpoch] = useState(0);
  const small = typeof window !== 'undefined' && window.innerWidth < 860;

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setNear(true);
      setVisible(true);
      return;
    }
    const nearIo = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          nearIo.disconnect();
        }
      },
      { rootMargin: '300px 0px' }
    );
    const visIo = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '80px 0px' });
    nearIo.observe(el);
    visIo.observe(el);
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      nearIo.disconnect();
      visIo.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <div ref={boxRef} style={{ width: '100%', height: '100%' }}>
      {near && (
        <Canvas
          key={epoch}
          frameloop={visible && tabVisible ? 'always' : 'never'}
          dpr={[1, small ? 1.5 : 2]}
          camera={{ position: [0, 0.25, 5.75], fov: 36 }}
          gl={{ alpha: true, antialias: !small, powerPreference: small ? 'low-power' : 'default' }}
          onCreated={({ gl }) => {
            const c = gl.domElement;
            c.addEventListener('webglcontextlost', (ev) => ev.preventDefault(), false);
            c.addEventListener('webglcontextrestored', () => setEpoch((n) => n + 1), false);
          }}
        >
          {children}
        </Canvas>
      )}
    </div>
  );
}

function GlobeScene({ location, phase, foldProgressRef, positionProgressRef, flightProgressRef }: GlobeSceneProps) {
  const earthGroup = useRef<THREE.Group>(null);
  const stagePlaneRef = useRef<THREE.Group>(null);
  const globePlaneRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const [dayTex, bumpTex] = useTexture(['/textures/earth-day.jpg', '/textures/earth-topology.png']);

  const R = 1.48;
  // Exact destination point on the 3D sphere (Campobasso: 41.5603° N, 14.6627° E)
  const targetPoint = useMemo(() => latLngToVec3(location.lat, location.lng, R), [location.lat, location.lng]);
  const pinTip = useMemo(() => latLngToVec3(location.lat, location.lng, R + 0.36), [location.lat, location.lng]);

  // Smoothly orient globe so exact (lat, lng) faces dead-center toward camera!
  const targetRotY = useMemo(() => -((location.lng + 90) * Math.PI) / 180, [location.lng]);
  const targetRotX = useMemo(() => ((location.lat - 14) * Math.PI) / 180, [location.lat]);

  // Flight path IN earthGroup LOCAL SPACE: two fast laps on a tilted great circle that passes through
  // Campobasso, then a descending final approach that lands EXACTLY on targetPoint.
  const TRAIL_STEPS = 480;
  const flightCurve = useMemo(() => {
    const endDir = latLngToVec3(location.lat, location.lng, 1).normalize();
    // Tilted rotation axis perpendicular to endDir, so each lap crosses the visible hemisphere diagonally
    const axis = new THREE.Vector3().crossVectors(endDir, new THREE.Vector3(0.55, 1, 0.2)).normalize();
    const APPROACH = 0.95; // final approach arc (rad) after the 2 laps
    const TOTAL = Math.PI * 4 + APPROACH;
    const pts: THREE.Vector3[] = [];
    const smooth = (x: number) => x * x * (3 - 2 * x);
    for (let i = 0; i <= TRAIL_STEPS; i++) {
      const t = i / TRAIL_STEPS;
      const theta = (1 - t) * TOTAL;
      const dir = endDir.clone().applyAxisAngle(axis, theta).normalize();
      // High cruise during the laps, smooth descent over the last ~22% to touch down on Campobasso (R + 0.025)
      const altitude = 0.025 + 0.4 * smooth(clamp01((0.8 - t) / 0.22));
      pts.push(dir.multiplyScalar(R + altitude));
    }
    return new THREE.CatmullRomCurve3(pts);
  }, [location.lat, location.lng]);

  const allTrailPts = useMemo(() => flightCurve.getPoints(TRAIL_STEPS), [flightCurve]);
  const localLaunchStart = useMemo(() => flightCurve.getPointAt(0.001), [flightCurve]);
  const localLaunchAhead = useMemo(() => flightCurve.getPointAt(0.02), [flightCurve]);
  const stageOrigin = useMemo(() => new THREE.Vector3(0, 0.06, 2.38), []);
  const tmpQuatA = useMemo(() => new THREE.Quaternion(), []);
  const tmpQuatB = useMemo(() => new THREE.Quaternion(), []);
  const tmpWorldStart = useMemo(() => new THREE.Vector3(), []);
  const tmpWorldAhead = useMemo(() => new THREE.Vector3(), []);
  const tmpEarthQuat = useMemo(() => new THREE.Quaternion(), []);

  const trailLineObj = useMemo(() => {
    const geom = new THREE.BufferGeometry().setFromPoints(allTrailPts);
    geom.setDrawRange(0, 0);
    const mat = new THREE.LineBasicMaterial({ color: '#60A5FA', transparent: true, opacity: 0.85 });
    return new THREE.Line(geom, mat);
  }, [allTrailPts]);

  const pinLineObj = useMemo(() => {
    const geom = new THREE.BufferGeometry().setFromPoints([targetPoint, pinTip]);
    const mat = new THREE.LineBasicMaterial({ color: '#60A5FA', transparent: true, opacity: 0.9 });
    return new THREE.Line(geom, mat);
  }, [targetPoint, pinTip]);

  useFrame((state, dt) => {
    const g = earthGroup.current;
    if (!g) return;

    if (phase === 'idle' || phase === 'origami') {
      g.rotation.y += dt * 0.14;
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, 0.22, dt * 2.2);
    } else if (phase === 'position') {
      // Gently turn globe toward the launch hemisphere so the plane meets the globe smoothly
      g.rotation.y = lerpAngle(g.rotation.y, targetRotY, dt * 3.0);
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetRotX, dt * 2.5);
    } else {
      // Rotate smoothly into exact Campobasso coordinates as the plane flies & lands!
      g.rotation.y = lerpAngle(g.rotation.y, targetRotY, dt * 2.2);
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetRotX, dt * 2.2);
    }

    g.updateMatrixWorld();

    if (phase === 'origami' && stagePlaneRef.current) {
      const f = clamp01(foldProgressRef.current);
      const tiltT = easeInOutCubic(clamp01(f / 0.45));
      // Start flat facing camera like the postcard, then tilt smoothly to show the 3D origami folds
      stagePlaneRef.current.position.set(0, 0.06 + Math.sin(f * Math.PI) * 0.07, 2.38);
      stagePlaneRef.current.rotation.set(
        THREE.MathUtils.lerp(Math.PI * 0.48, 0.52, tiltT),
        THREE.MathUtils.lerp(0, -0.42, easeInOutCubic(f)),
        THREE.MathUtils.lerp(0, 0.12, tiltT)
      );
      stagePlaneRef.current.scale.setScalar(THREE.MathUtils.lerp(1.16, 0.88, easeInOutCubic(f)));
      trailLineObj.geometry.setDrawRange(0, 0);
    }

    if (phase === 'position' && stagePlaneRef.current) {
      const t = easeInOutCubic(clamp01(positionProgressRef.current));
      // Compute live world position & tangent of the exact launch point on the rotating globe
      tmpWorldStart.copy(localLaunchStart).applyMatrix4(g.matrixWorld);
      tmpWorldAhead.copy(localLaunchAhead).applyMatrix4(g.matrixWorld);
      const worldForward = tmpWorldAhead.clone().sub(tmpWorldStart).normalize();
      const worldUp = tmpWorldStart.clone().normalize();

      stagePlaneRef.current.position.lerpVectors(stageOrigin, tmpWorldStart, t);
      stagePlaneRef.current.position.y += Math.sin(t * Math.PI) * 0.16;

      tmpQuatA.setFromEuler(new THREE.Euler(0.52, -0.42, 0.12));
      buildFlightQuaternion(worldForward, worldUp, tmpQuatB);
      stagePlaneRef.current.quaternion.slerpQuaternions(tmpQuatA, tmpQuatB, t);
      stagePlaneRef.current.scale.setScalar(THREE.MathUtils.lerp(0.88, 0.48, t));
      trailLineObj.geometry.setDrawRange(0, 0);
    }

    if (phase === 'flying' && globePlaneRef.current) {
      // Fast laps, long ease-out into the landing
      const ft = Math.min(0.999, Math.max(0.001, flightProgressRef.current));
      const p = Math.min(0.999, Math.max(0.001, 1 - Math.pow(1 - ft, 2)));
      const pos = flightCurve.getPointAt(p);
      const ahead = flightCurve.getPointAt(Math.min(1, p + 0.012));
      const forward = ahead.clone().sub(pos).normalize();
      const radialUp = pos.clone().normalize();

      globePlaneRef.current.position.copy(pos);
      buildFlightQuaternion(forward, radialUp, tmpEarthQuat);
      globePlaneRef.current.quaternion.copy(tmpEarthQuat);

      // Gentle shrink on final approach into Campobasso
      const sc = 0.66 - p * 0.3;
      globePlaneRef.current.scale.setScalar(Math.max(0.34, sc));

      // Only a trailing window of the trail, so the two laps don't clutter the globe
      const idx = Math.floor(p * (allTrailPts.length - 1));
      const from = Math.max(0, idx - 90);
      trailLineObj.geometry.setDrawRange(from, idx - from + 1);
    }

    if (phase === 'landed' && pulseRef.current) {
      const s = 1 + ((state.clock.elapsedTime * 1.4) % 1) * 2.2;
      pulseRef.current.scale.setScalar(s);
      const mat = pulseRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.75 - ((state.clock.elapsedTime * 1.4) % 1) * 0.75);
      // Keep full trail faintly visible showing the journey to Campobasso
      const tail = Math.max(0, allTrailPts.length - 70);
      trailLineObj.geometry.setDrawRange(tail, allTrailPts.length - tail);
    }
  });

  const showStagePlane = phase === 'origami' || phase === 'position';
  const showGlobePlane = phase === 'flying';

  return (
    <>
      <ambientLight intensity={1.15} />
      <directionalLight position={[4, 4, 5]} intensity={2.2} color="#FFF8EC" />
      <directionalLight position={[-4, -2, -3]} intensity={0.65} color="#60A5FA" />

      <group ref={earthGroup} rotation={[0.22, -1.6, 0]}>
        <mesh>
          <sphereGeometry args={[R, 64, 64]} />
          <meshStandardMaterial map={dayTex} bumpMap={bumpTex} bumpScale={0.04} roughness={0.72} metalness={0.08} />
        </mesh>

        {/* Soft atmospheric glow */}
        <mesh scale={1.045}>
          <sphereGeometry args={[R, 48, 48]} />
          <meshBasicMaterial color="#3B82F6" transparent opacity={0.14} side={THREE.BackSide} />
        </mesh>

        {/* Geodesic flight trail & airplane IN earthGroup space so it lands EXACTLY on Campobasso! */}
        {(phase === 'flying' || phase === 'landed') && <primitive object={trailLineObj} />}
        {showGlobePlane && (
          <group ref={globePlaneRef}>
            <OrigamiPaperPlane foldRef={foldProgressRef} />
          </group>
        )}

        {phase === 'landed' && (
          <group>
            <mesh position={targetPoint}>
              <sphereGeometry args={[0.042, 16, 16]} />
              <meshBasicMaterial color="#60A5FA" />
            </mesh>
            <mesh ref={pulseRef} position={targetPoint}>
              <sphereGeometry args={[0.048, 16, 16]} />
              <meshBasicMaterial color="#93C5FD" transparent opacity={0.6} />
            </mesh>
            <primitive object={pinLineObj} />
            <Html position={pinTip} center style={{ pointerEvents: 'none' }}>
              <div className="am-landed-pill">
                <i className="am-lp-dot" aria-hidden="true" />
                <span>{T('Atterrata a', 'Landed in')} {location.city}</span>
              </div>
            </Html>
          </group>
        )}
      </group>

      {showStagePlane && (
        <group ref={stagePlaneRef}>
          <OrigamiPaperPlane foldRef={foldProgressRef} />
        </group>
      )}
    </>
  );
}

export function AirMailContact({ location = DEFAULT_DANILO_LOCATION }: { location?: DaniloLocation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [phase, setPhase] = useState<SendPhase>('idle');
  const [error, setError] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('');
  const foldProgressRef = useRef(0);
  const positionProgressRef = useRef(0);
  const flightProgressRef = useRef(0);

  const todayLabel = useMemo(
    () =>
      new Date()
        .toLocaleDateString(EN ? 'en-GB' : 'it-IT', { day: 'numeric', month: 'long', year: 'numeric' })
        .toUpperCase(),
    []
  );

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'idle') return;
    if (!name.trim()) {
      setError(T('Inserisci il tuo nome sulla cartolina prima di inviarla.', 'Add your name to the postcard before sending it.'));
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(T('Inserisci una tua email valida così Danilo può risponderti.', 'Enter a valid email so Danilo can reply to you.'));
      return;
    }
    if (!message.trim()) {
      setError(T('Scrivi un messaggio sulla cartolina prima di farla decollare!', 'Write a message on the postcard before it takes off!'));
      return;
    }
    setError('');
    setDeliveryNote('');
    foldProgressRef.current = 0;
    positionProgressRef.current = 0;
    flightProgressRef.current = 0;
    setPhase('origami');

    // Real email delivery via Cloudflare Pages Function (/api/contact -> Resend)
    let cancelled = false;
    const sendPromise = (async () => {
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            message: message.trim(),
            topics: [`AirMail → ${location.city}`],
          }),
        });

        if (!res.ok) {
          if (res.status === 404 && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
            return { ok: true, localMock: true };
          }
          const body = await res.json().catch(() => ({}));
          return { ok: false, error: body.error || T('Impossibile inviare l’email in questo momento.', 'Unable to send the email right now.') };
        }

        const data = await res.json().catch(() => ({}));
        return { ok: true, mock: Boolean(data.mock) };
      } catch (err: any) {
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
          return { ok: true, localMock: true };
        }
        return { ok: false, error: err?.message || T('Errore di rete durante l’invio.', 'Network error while sending.') };
      }
    })();

    // Helper for 60fps animation stages
    const runAnim = (dur: number, ref: React.MutableRefObject<number>, onDone: () => void) => {
      const t0 = performance.now();
      const step = (now: number) => {
        if (cancelled) return;
        const p = Math.min(1, (now - t0) / dur);
        ref.current = p;
        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          onDone();
        }
      };
      requestAnimationFrame(step);
    };

    // Stage 1: 3D Origami Paper Fold (1550ms)
    runAnim(1550, foldProgressRef, () => {
      // Stage 2: Position folded 3D paper airplane onto the globe (750ms)
      setPhase('position');
      runAnim(750, positionProgressRef, () => {
        // Stage 3: two fast laps around the globe, then landing on Campobasso (3800ms)
        setPhase('flying');
        runAnim(3800, flightProgressRef, async () => {
          const result = await sendPromise;
          if (!result.ok) {
            cancelled = true;
            foldProgressRef.current = 0;
            positionProgressRef.current = 0;
            flightProgressRef.current = 0;
            setPhase('idle');
            setError(result.error || T('Errore durante l’invio. Riprova o scrivi a danilo.mastropaolo05@gmail.com', 'Error while sending. Try again or write to danilo.mastropaolo05@gmail.com'));
            return;
          }
          if (result.localMock || result.mock) {
            setDeliveryNote(T('Modalità anteprima locale: in produzione l’email viene recapitata via Resend.', 'Local preview mode: in production the email is delivered via Resend.'));
          } else {
            setDeliveryNote(T(`Email recapitata a Danilo (${location.city})!`, `Email delivered to Danilo (${location.city})!`));
          }
          setPhase('landed');
        });
      });
    });
  };

  const reset = () => {
    setMessage('');
    setDeliveryNote('');
    foldProgressRef.current = 0;
    positionProgressRef.current = 0;
    flightProgressRef.current = 0;
    setPhase('idle');
    setError('');
  };

  const previewText =
    message.trim() ||
    T(`Ciao Danilo! Ti scrivo per parlarti di un'idea o di un progetto da costruire insieme...`, `Hi Danilo! I'm writing to talk about an idea or a project to build together...`);

  const isBusy = phase === 'origami' || phase === 'position' || phase === 'flying';

  return (
    <div className="am-wrap">
      <div className="am-stage">
        <div className="am-globe-box">
          <LazyGlobeCanvas>
            <GlobeScene
              location={location}
              phase={phase}
              foldProgressRef={foldProgressRef}
              positionProgressRef={positionProgressRef}
              flightProgressRef={flightProgressRef}
            />
          </LazyGlobeCanvas>
        </div>

        {/* Floating Perforated AirMail Postcard (cross-fades seamlessly into 3D Origami sheet) */}
        <div className={`am-postcard phase-${phase}`} aria-hidden={phase !== 'idle'}>
          <div className="am-flap am-flap-l" aria-hidden="true" />
          <div className="am-flap am-flap-r" aria-hidden="true" />
          <div className="am-pc-content">
            <div className="am-pc-top">
              <span className="am-pc-date">{todayLabel}</span>
              <span className="am-pc-stamp">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
                <small>AIR MAIL</small>
              </span>
            </div>
            <p className="am-pc-body">{previewText}</p>
            <div className="am-pc-foot">
              <span>{name.trim() ? `— ${name.trim()}` : T('— In partenza', '— Departing')}</span>
              <span>→ {location.city}</span>
            </div>
          </div>
        </div>
      </div>

      <form className="am-composer" onSubmit={handleSend} noValidate>
        <div className="am-comp-head">
          <span className="am-to">{T('A', 'To')}</span>
          <span className="am-recip">
            <img src="/danilo-profile.jpg" alt="Danilo" />
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 14.5 9 2.5 2.5 0 0 1 12 11.5z" />
            </svg>
            <b>Danilo</b> · {location.city}
          </span>
        </div>

        <div className="am-fields">
          <input
            type="text"
            className="am-in"
            placeholder={T('Il tuo nome', 'Your name')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={phase !== 'idle'}
            maxLength={60}
          />
          <input
            type="email"
            className="am-in"
            placeholder={T('La tua email', 'Your email')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={phase !== 'idle'}
            maxLength={120}
            required
          />
        </div>

        <textarea
          className="am-ta"
          rows={2}
          placeholder={T(`Scrivi una cartolina verso ${location.city}...`, `Write a postcard to ${location.city}...`)}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (error) setError('');
          }}
          disabled={phase !== 'idle'}
          maxLength={320}
        />

        {error && <p className="am-err">{error}</p>}
        {deliveryNote && phase === 'landed' && <p className="am-ok">{deliveryNote}</p>}

        <div className="am-comp-foot">
          <div className="am-status">
            {phase === 'idle' && <span>{T('Pronta al decollo per', 'Ready for takeoff to')} {location.city}</span>}
            {phase === 'origami' && <span>{T('Piegando la cartolina in 3D...', 'Folding the postcard in 3D...')}</span>}
            {phase === 'position' && <span>{T('Posizionamento in orbita...', 'Moving into orbit...')}</span>}
            {phase === 'flying' && <span>{T('In volo verso', 'Flying to')} {location.city}...</span>}
            {phase === 'landed' && (
              <button type="button" className="am-again" onClick={reset}>
                {T('Scrivi un’altra cartolina', 'Write another postcard')}
              </button>
            )}
          </div>

          <button type="submit" className={`am-send phase-${phase}`} disabled={phase !== 'idle'}>
            {phase === 'idle' && (
              <>
                {T('Invia', 'Send')}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
              </>
            )}
            {isBusy && (
              <>
                {T('Invio', 'Sending')}
                <i className="am-spin" aria-hidden="true" />
              </>
            )}
            {phase === 'landed' && (
              <>
                {T('Inviata', 'Sent')}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
                  <path fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" d="M8.5 12.5l2.5 2.5 4.5-5" />
                </svg>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
