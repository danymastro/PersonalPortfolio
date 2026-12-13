import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { Check, Loader2, MapPin, RotateCcw, Send } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { useLanguage } from '../i18n/LanguageContext';

type FlightPhase = 'idle' | 'folding' | 'orbiting' | 'landed';

interface GlobeMeshProps {
  phase: FlightPhase;
}

const EarthMesh: React.FC<GlobeMeshProps> = ({ phase }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  const texture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load('/textures/earth-day.jpg');
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    // Target rotation roughly centering Europe / Italy (~lon 14.6°E)
    const italyYaw = -1.82;
    const italyPitch = 0.56;

    if (phase === 'orbiting') {
      meshRef.current.rotation.y += delta * 0.9;
      meshRef.current.rotation.x = THREE.MathUtils.lerp(
        meshRef.current.rotation.x,
        italyPitch,
        delta * 2.5
      );
    } else if (phase === 'landed') {
      meshRef.current.rotation.y = THREE.MathUtils.lerp(
        meshRef.current.rotation.y,
        italyYaw,
        delta * 3.5
      );
      meshRef.current.rotation.x = THREE.MathUtils.lerp(
        meshRef.current.rotation.x,
        italyPitch,
        delta * 3.5
      );
    } else {
      meshRef.current.rotation.y += delta * 0.14;
      meshRef.current.rotation.x = THREE.MathUtils.lerp(
        meshRef.current.rotation.x,
        0.42,
        delta * 2
      );
    }
  });

  return (
    <group>
      <mesh ref={meshRef} rotation={[0.42, -1.82, 0]}>
        <sphereGeometry args={[2.05, 48, 48]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.85}
          metalness={0.05}
        />
      </mesh>
      {/* Subtle atmospheric halo */}
      <mesh scale={1.06}>
        <sphereGeometry args={[2.05, 32, 32]} />
        <meshBasicMaterial
          color="#3B82F6"
          transparent
          opacity={0.14}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
};

export const BrutalistPostcardContact: React.FC = () => {
  const { personal } = PORTFOLIO_DATA;
  const { language } = useLanguage();
  const isIt = language === 'it';

  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [phase, setPhase] = useState<FlightPhase>('idle');
  const [planeInFront, setPlaneInFront] = useState(true);

  const postcardRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const todayFormatted = useMemo(() => {
    const d = new Date();
    return d
      .toLocaleDateString(isIt ? 'it-IT' : 'en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
      .toUpperCase();
  }, [isIt]);

  const previewText =
    message.trim() ||
    (isIt
      ? 'Ciao Danilo! Ho un progetto digitale in mente (web, app, video o firmware). Parliamone!'
      : 'Hey Danilo! I have a digital project in mind (web, app, video, or firmware). Let’s build it!');

  useEffect(() => {
    return () => {
      timelineRef.current?.kill();
    };
  }, []);

  const triggerSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'idle') return;

    const finalMessage = message.trim() || previewText;
    const finalEmail = email.trim() || 'visitor@portfolio.local';

    // Fire backend request in background (gracefully ignores local offline dev)
    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: finalEmail.split('@')[0] || 'Portfolio Visitor',
        email: finalEmail,
        topic: 'Postcard Contact',
        message: finalMessage,
      }),
    }).catch(() => {
      /* offline / local dev */
    });

    // Run the Fold -> Paper Plane -> 3D Orbit -> Land animation
    setPhase('folding');
    setPlaneInFront(true);

    timelineRef.current?.kill();
    const tl = gsap.timeline();
    timelineRef.current = tl;

    // 1. Fold postcard inward & shrink into the plane
    if (postcardRef.current) {
      tl.to(postcardRef.current, {
        scaleX: 0.25,
        scaleY: 0.72,
        rotateX: 42,
        y: 18,
        duration: 0.45,
        ease: 'power2.in',
      }).to(postcardRef.current, {
        scale: 0.15,
        opacity: 0,
        duration: 0.28,
        ease: 'power2.in',
      });
    }

    // 2. Pop out Paper Airplane & orbit around the 3D Earth
    tl.call(() => setPhase('orbiting'));

    const orbitState = { angle: -Math.PI * 0.45 };
    if (planeRef.current) {
      tl.fromTo(
        planeRef.current,
        { opacity: 0, scale: 0.4, x: 0, y: 10, rotation: -20 },
        { opacity: 1, scale: 1.05, duration: 0.25, ease: 'back.out(2)' }
      );

      // Animate orbital trail stroke
      if (trailRef.current) {
        const len = trailRef.current.getTotalLength();
        gsap.set(trailRef.current, {
          strokeDasharray: len,
          strokeDashoffset: len,
          opacity: 0.9,
        });
        tl.to(
          trailRef.current,
          { strokeDashoffset: 0, duration: 2.1, ease: 'power1.inOut' },
          '<'
        );
      }

      // Parametric elliptical orbit around the globe
      tl.to(
        orbitState,
        {
          angle: Math.PI * 1.95,
          duration: 2.25,
          ease: 'power1.inOut',
          onUpdate: () => {
            const a = orbitState.angle;
            const rx = 165;
            const ry = 48;
            const x = Math.cos(a) * rx;
            const y = Math.sin(a) * ry + Math.cos(a) * 14;
            const depth = Math.sin(a); // > 0 in front, < 0 behind
            const scale = 0.68 + ((depth + 1) / 2) * 0.52;
            const dx = -Math.sin(a) * rx;
            const dy = Math.cos(a) * ry - Math.sin(a) * 14;
            const deg = (Math.atan2(dy, dx) * 180) / Math.PI;

            setPlaneInFront(depth >= -0.15);

            if (planeRef.current) {
              gsap.set(planeRef.current, {
                x,
                y,
                scale,
                rotation: deg + 45,
                opacity: depth < -0.55 ? 0.45 : 1,
              });
            }
          },
        },
        '<'
      );

      // Dive onto Italy / Campobasso
      tl.to(planeRef.current, {
        x: 18,
        y: -18,
        scale: 0.25,
        opacity: 0,
        duration: 0.4,
        ease: 'power2.in',
      });
    }

    // 3. Landed state
    tl.call(() => {
      setPhase('landed');
      if (trailRef.current) {
        gsap.to(trailRef.current, { opacity: 0.25, duration: 0.5 });
      }
    });
  };

  const resetPostcard = () => {
    timelineRef.current?.kill();
    setPhase('idle');
    setMessage('');
    if (postcardRef.current) {
      gsap.set(postcardRef.current, {
        scale: 1,
        scaleX: 1,
        scaleY: 1,
        rotateX: 0,
        y: 0,
        opacity: 1,
      });
    }
    if (planeRef.current) {
      gsap.set(planeRef.current, { opacity: 0, x: 0, y: 0, scale: 0.5 });
    }
    if (trailRef.current) {
      gsap.set(trailRef.current, { opacity: 0 });
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Brutalist Container Frame */}
      <div className="relative bg-[#111214] border-[3px] border-black rounded-3xl overflow-hidden shadow-[8px_8px_0_0_#FDE047]">
        {/* Top Brutalist Status Strip */}
        <div className="px-4 sm:px-6 py-3 bg-[#FDE047] border-b-[3px] border-black flex items-center justify-between gap-2 text-black">
          <div className="flex items-center gap-2 font-mono text-[11px] font-extrabold uppercase tracking-wider">
            <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A] border border-black animate-pulse" />
            <span>AIR MAIL // DIRECT DISPATCH</span>
          </div>
          <span className="hidden sm:inline-block font-mono text-[10px] font-bold bg-black text-[#FDE047] px-2.5 py-0.5 rounded">
            41.56° N, 14.66° E · CAMPOBASSO
          </span>
        </div>

        {/* 3D Earth + Postcard Stage */}
        <div className="relative h-[340px] sm:h-[380px] w-full flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_55%,rgba(37,99,235,0.22),transparent_68%)]">
          {/* 3D Earth Canvas */}
          <div className="absolute inset-0 z-10 pointer-events-none">
            <Canvas camera={{ position: [0, 0, 5.4], fov: 44 }} dpr={[1, 1.5]}>
              <ambientLight intensity={1.15} />
              <directionalLight position={[5, 3, 5]} intensity={1.8} />
              <directionalLight position={[-4, -2, -3]} intensity={0.45} color="#60A5FA" />
              <Suspense fallback={null}>
                <EarthMesh phase={phase} />
              </Suspense>
            </Canvas>
          </div>

          {/* Orbital Flight Trail SVG */}
          <svg
            viewBox="-220 -120 440 240"
            className="absolute inset-0 w-full h-full z-20 pointer-events-none"
          >
            <path
              ref={trailRef}
              d="M -165 0 A 165 48 -6 1 1 165 0 A 165 48 -6 1 1 -165 0"
              fill="none"
              stroke="#FDE047"
              strokeWidth="2.5"
              strokeLinecap="round"
              style={{ opacity: 0 }}
            />
          </svg>

          {/* Folding Neo-Brutalist Postcard */}
          <div
            ref={postcardRef}
            className={`relative z-30 w-[265px] sm:w-[310px] bg-[#FFFDF5] text-slate-900 border-[3px] border-black rounded-md p-4 sm:p-5 shadow-[6px_6px_0_0_rgba(0,0,0,1)] transition-shadow ${
              phase === 'landed' ? 'pointer-events-none' : ''
            }`}
            style={{
              perspective: '900px',
              display: phase === 'orbiting' || phase === 'landed' ? 'none' : 'block',
            }}
          >
            {/* Postcard top: Date + AIR MAIL Stamp */}
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <span className="block font-mono text-[10px] font-bold tracking-widest text-slate-500">
                  {todayFormatted}
                </span>
                <span className="inline-block mt-1 px-1.5 py-0.5 bg-[#FDE047] border border-black font-mono text-[9px] font-extrabold uppercase">
                  PRIORITY MAIL
                </span>
              </div>

              {/* Neo-Brutalist Blue Postage Stamp */}
              <div className="w-12 h-14 bg-[#2563EB] border-2 border-black p-1.5 flex flex-col items-center justify-between text-white shadow-[2px_2px_0_0_#000] shrink-0">
                <Send className="w-5 h-5 -rotate-12" />
                <span className="font-mono text-[7px] font-extrabold tracking-wider leading-none">
                  AIR MAIL
                </span>
              </div>
            </div>

            {/* Postcard Message Preview */}
            <p className="font-mono text-xs sm:text-[13px] leading-relaxed text-slate-800 line-clamp-4 min-h-[4.5rem] text-left border-t-2 border-dashed border-black/20 pt-2.5">
              {previewText}
            </p>
          </div>

          {/* Flying Paper Airplane */}
          <div
            ref={planeRef}
            className={`absolute pointer-events-none ${planeInFront ? 'z-30' : 'z-0'}`}
            style={{ opacity: 0 }}
          >
            <div className="w-12 h-12 flex items-center justify-center drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)]">
              <svg viewBox="0 0 64 64" className="w-11 h-11">
                <polygon
                  points="58,6 6,28 28,36 58,6"
                  fill="#FFFDF5"
                  stroke="#000000"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <polygon
                  points="58,6 28,36 36,58 58,6"
                  fill="#FDE047"
                  stroke="#000000"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <polygon
                  points="28,36 25,51 35,42"
                  fill="#2563EB"
                  stroke="#000000"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Landed Pin & Brutalist Toast Badge */}
          {phase === 'landed' && (
            <div className="absolute z-30 flex flex-col items-center -translate-y-6 animate-fade-in">
              <div className="flex items-center gap-2 px-3.5 py-2 bg-[#D0FF71] text-black border-2 border-black rounded-full shadow-[4px_4px_0_0_#000] font-mono text-xs font-extrabold uppercase tracking-wider">
                <img
                  src={personal.avatar}
                  alt={personal.name}
                  className="w-6 h-6 rounded-full object-cover object-top border border-black"
                />
                <span>
                  {isIt ? 'Atterrata a Campobasso!' : 'Landed in Campobasso!'}
                </span>
              </div>
              <div className="w-0.5 h-8 bg-[#FDE047]" />
              <div className="relative flex items-center justify-center">
                <span className="absolute w-6 h-6 rounded-full bg-[#2563EB]/60 animate-ping" />
                <span className="relative w-3.5 h-3.5 rounded-full bg-[#2563EB] border-2 border-white" />
              </div>
            </div>
          )}
        </div>

        {/* Neo-Brutalist Compose Box */}
        <form
          onSubmit={triggerSend}
          className="relative z-30 bg-[#FFFDF5] text-slate-900 border-t-[3px] border-black p-4 sm:p-6 space-y-4"
        >
          {/* Recipient Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-black/15">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs font-extrabold uppercase text-slate-500">
                {isIt ? 'A:' : 'TO:'}
              </span>
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-[#F4C430] border-2 border-black rounded-full font-mono text-xs font-bold text-black shadow-[2px_2px_0_0_#000]">
                <img
                  src={personal.avatar}
                  alt={personal.name}
                  className="w-5 h-5 rounded-full object-cover object-top border border-black"
                />
                <span>Danilo</span>
                <span className="inline-flex items-center gap-0.5 text-[10px] opacity-80">
                  <MapPin className="w-3 h-3" />
                  Campobasso
                </span>
              </span>
            </div>

            <a
              href={`mailto:${personal.email}`}
              className="font-mono text-[11px] font-bold text-slate-600 hover:text-[#2563EB] underline decoration-2 underline-offset-2"
            >
              {personal.email}
            </a>
          </div>

          {/* Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input
              type="email"
              required
              disabled={phase !== 'idle'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isIt ? 'la-tua@email.it' : 'your@email.com'}
              className="sm:col-span-5 px-3.5 py-2.5 bg-white border-2 border-black rounded-xl font-mono text-xs sm:text-sm font-medium placeholder:text-slate-400 focus:outline-none focus:bg-[#FDE047]/15 disabled:opacity-60"
            />
            <input
              type="text"
              required
              disabled={phase !== 'idle'}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                isIt
                  ? 'Scrivi una cartolina: app, sito, video, grafica o firmware...'
                  : 'Write a postcard: app, site, video, graphics or firmware...'
              }
              className="sm:col-span-7 px-3.5 py-2.5 bg-white border-2 border-black rounded-xl font-space text-sm font-medium placeholder:text-slate-400 focus:outline-none focus:bg-[#FDE047]/15 disabled:opacity-60"
            />
          </div>

          {/* Bottom Bar: Status + Send / Reset Button */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-slate-600">
              {phase === 'idle' && (
                <span>
                  {isIt
                    ? 'Pronta al decollo — rispondo entro 24h'
                    : 'Ready for takeoff — I reply within 24h'}
                </span>
              )}
              {(phase === 'folding' || phase === 'orbiting') && (
                <span className="text-[#2563EB]">
                  {isIt
                    ? '✈ In volo verso Campobasso...'
                    : '✈ On its way to Campobasso...'}
                </span>
              )}
              {phase === 'landed' && (
                <button
                  type="button"
                  onClick={resetPostcard}
                  className="inline-flex items-center gap-1.5 text-black underline decoration-2 underline-offset-4 hover:text-[#2563EB]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isIt ? 'Scrivi un’altra cartolina' : 'Write another'}</span>
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={phase !== 'idle'}
              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border-2 border-black font-mono font-extrabold text-xs sm:text-sm uppercase tracking-wider transition-all ${
                phase === 'landed'
                  ? 'bg-[#4ADE80] text-black shadow-none'
                  : 'bg-[#2563EB] text-white shadow-[3px_3px_0_0_#000] hover:bg-[#FDE047] hover:text-black hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]'
              } disabled:cursor-default`}
            >
              {phase === 'idle' && (
                <>
                  <span>{isIt ? 'INVIA CARTOLINA' : 'SEND POSTCARD'}</span>
                  <Send className="w-4 h-4" />
                </>
              )}
              {(phase === 'folding' || phase === 'orbiting') && (
                <>
                  <span>{isIt ? 'IN VOLO...' : 'SENDING...'}</span>
                  <Loader2 className="w-4 h-4 animate-spin" />
                </>
              )}
              {phase === 'landed' && (
                <>
                  <span>{isIt ? 'INVIATA' : 'SENT'}</span>
                  <Check className="w-4 h-4 stroke-[3]" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
