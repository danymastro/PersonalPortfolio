import * as THREE from 'three';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, extend, useFrame } from '@react-three/fiber';
import { useGLTF, useTexture, Environment, Lightformer } from '@react-three/drei';
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint } from '@react-three/rapier';
import { MeshLineGeometry, MeshLineMaterial } from 'meshline';

extend({ MeshLineGeometry, MeshLineMaterial });

declare global {
  namespace JSX {
    interface IntrinsicElements {
      meshLineGeometry: any;
      meshLineMaterial: any;
    }
  }
}

const TAG_GLB =
  'https://assets.vercel.com/image/upload/contentful/image/e5382hct74si/5huRVDzcoDwnbgrKUo1Lzs/53b6dd7d6b4ffcdbd338fa60265949e1/tag.glb';
const BAND_TEX =
  'https://assets.vercel.com/image/upload/contentful/image/e5382hct74si/SOT1hmCesOHxEYxL7vkoZ/c57b29c85912047c414311723320c16b/band.jpg';

if (typeof window !== 'undefined') {
  useGLTF.preload(TAG_GLB);
  useTexture.preload(BAND_TEX);
}

/** Procedural crisp canvas texture for Danilo's Web Summit Alpha Startup badge */
function useDaniloBadgeTexture() {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = (photo?: HTMLImageElement) => {
      // Background: deep navy-charcoal card
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, 1024, 1024);

      // Front face occupies roughly the left half (0..512) of the tag.glb UV map
      // Let's paint BOTH halves nicely so front & back look great!
      const paintFace = (ox: number, isBack: boolean) => {
        ctx.save();
        ctx.translate(ox, 0);

        // Subtle card gradient
        const grad = ctx.createLinearGradient(0, 0, 512, 1024);
        grad.addColorStop(0, '#13233A');
        grad.addColorStop(1, '#0B1220');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 1024);

        // Top accent bar (VibesOut lime + Web Summit coral)
        const bar = ctx.createLinearGradient(0, 0, 512, 0);
        bar.addColorStop(0, '#D0FF71');
        bar.addColorStop(0.55, '#38BDF8');
        bar.addColorStop(1, '#FF6B4A');
        ctx.fillStyle = bar;
        ctx.fillRect(0, 0, 512, 34);

        if (!isBack) {
          // Badge header
          ctx.fillStyle = '#D0FF71';
          ctx.font = '800 28px "Bricolage Grotesque", sans-serif';
          ctx.fillText('ALPHA STARTUP · LISBON', 42, 115);

          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          ctx.font = '600 22px "Geist", sans-serif';
          ctx.fillText('WEB SUMMIT · STARTUP SHOWCASE', 42, 152);

          // Avatar circle
          if (photo) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(256, 360, 118, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            const m = Math.min(photo.width, photo.height);
            ctx.drawImage(photo, (photo.width - m) / 2, (photo.height - m) / 2, m, m, 138, 242, 236, 236);
            ctx.restore();
          }
          ctx.strokeStyle = '#D0FF71';
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.arc(256, 360, 122, 0, Math.PI * 2);
          ctx.stroke();

          // Name
          ctx.fillStyle = '#FFF8EC';
          ctx.font = '800 46px "Bricolage Grotesque", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('DANILO', 256, 565);
          ctx.fillText('MASTROPAOLO', 256, 620);

          // Role pill
          ctx.fillStyle = '#D0FF71';
          ctx.beginPath();
          ctx.roundRect(96, 660, 320, 54, 27);
          ctx.fill();
          ctx.fillStyle = '#13233A';
          ctx.font = '800 24px "Bricolage Grotesque", sans-serif';
          ctx.fillText('FOUNDER · VIBESOUT', 256, 695);

          // Footer meta
          ctx.fillStyle = 'rgba(255,248,236,0.65)';
          ctx.font = '600 22px "Geist", monospace';
          ctx.fillText('CAMPOBASSO  →  WORLD', 256, 795);

          // Barcode stripes
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          for (let i = 0; i < 36; i++) {
            const w = i % 3 === 0 ? 6 : i % 2 === 0 ? 3 : 2;
            ctx.fillRect(76 + i * 10, 845, w, 66);
          }
          ctx.textAlign = 'left';
        } else {
          ctx.fillStyle = '#FFF8EC';
          ctx.textAlign = 'center';
          ctx.font = '800 54px "Bricolage Grotesque", sans-serif';
          ctx.fillText('VIBESOUT', 256, 460);
          ctx.fillStyle = '#D0FF71';
          ctx.font = '700 24px "Geist", monospace';
          ctx.fillText('vibesout.com', 256, 515);
          ctx.fillStyle = 'rgba(255,248,236,0.5)';
          ctx.font = '600 20px "Geist", sans-serif';
          ctx.fillText('SPEAKER · STARTUP SHOWCASE', 256, 580);
          ctx.textAlign = 'left';
        }

        ctx.restore();
      };

      paintFace(0, false);
      paintFace(512, true);

      const texture = new THREE.CanvasTexture(canvas);
      texture.flipY = false;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 16;
      texture.needsUpdate = true;
      setTex(texture);
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => draw(img);
    img.onerror = () => draw();
    img.src = '/danilo-profile.jpg';
  }, []);

  return tex;
}

export default function EventIdcard() {
  const [dragging, setDragging] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [deskEl, setDeskEl] = useState<HTMLElement | null>(null);
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 860 : false);

  useEffect(() => {
    setDeskEl(document.getElementById('desk'));
    const onResize = () => setIsMobile(window.innerWidth < 860);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (!deskEl) return null;

  const active = dragging || hovering || isMobile;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        pointerEvents: active ? 'auto' : 'none',
      }}
    >
      <Canvas
        camera={{ position: [0, 0, isMobile ? 13 : 16.5], fov: 26 }}
        gl={{ alpha: true, antialias: true }}
        eventSource={deskEl}
        eventPrefix="client"
        style={{ pointerEvents: active ? 'auto' : 'none' }}
      >
        <ambientLight intensity={Math.PI * 0.85} />
        <Physics interpolate gravity={[0, -40, 0]} timeStep={1 / 60}>
          <Band anchorX={isMobile ? 0 : 2.9} onDragChange={setDragging} onHoverChange={setHovering} />
        </Physics>
        <Environment blur={0.75}>
          <Lightformer intensity={2} color="white" position={[0, -1, 5]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={3} color="white" position={[-1, -1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={3} color="white" position={[1, 1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={8} color="white" position={[-10, 0, 14]} rotation={[0, Math.PI / 2, Math.PI / 3]} scale={[100, 10, 1]} />
        </Environment>
      </Canvas>
    </div>
  );
}

type GLTFResult = {
  nodes: { card: THREE.Mesh; clip: THREE.Mesh; clamp: THREE.Mesh };
  materials: { base: THREE.MeshStandardMaterial; metal: THREE.MeshStandardMaterial };
};

function Band({
  maxSpeed = 50,
  minSpeed = 10,
  anchorX = 0,
  onDragChange,
  onHoverChange,
}: {
  maxSpeed?: number;
  minSpeed?: number;
  anchorX?: number;
  onDragChange?: (d: boolean) => void;
  onHoverChange?: (h: boolean) => void;
}) {
  const band = useRef<THREE.Mesh>(null);
  const lineGeometry = useRef<any>(null);
  const fixed = useRef<any>(null);
  const j1 = useRef<any>(null);
  const j2 = useRef<any>(null);
  const j3 = useRef<any>(null);
  const card = useRef<any>(null);

  const vec = useMemo(() => new THREE.Vector3(), []);
  const ang = useMemo(() => new THREE.Vector3(), []);
  const rot = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);

  const segmentProps: any = {
    type: 'dynamic',
    canSleep: true,
    colliders: false,
    angularDamping: 2,
    linearDamping: 2,
  };

  const { nodes, materials } = useGLTF(TAG_GLB) as unknown as GLTFResult;
  const texture = useTexture(BAND_TEX);
  const customCardTex = useDaniloBadgeTexture();

  const [curve] = useState(
    () => new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()])
  );
  const [dragged, drag] = useState<THREE.Vector3 | false>(false);
  const [hovered, hover] = useState(false);

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1]);
  useSphericalJoint(j3, card, [[0, 0, 0], [0, 1.45, 0]]);

  useEffect(() => {
    onDragChange?.(Boolean(dragged));
    if (!dragged) return;
    const stop = () => drag(false);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => {
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
  }, [dragged, onDragChange]);

  useEffect(() => {
    onHoverChange?.(hovered);
    if (hovered) {
      document.body.style.cursor = dragged ? 'grabbing' : 'grab';
      return () => {
        document.body.style.cursor = 'auto';
      };
    }
  }, [hovered, dragged, onHoverChange]);

  useFrame((state, delta) => {
    if (dragged && card.current) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));
      [card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp());
      card.current?.setNextKinematicTranslation({
        x: vec.x - dragged.x,
        y: vec.y - dragged.y,
        z: vec.z - dragged.z,
      });
    }
    if (fixed.current && j1.current && j2.current && j3.current && card.current) {
      [j1, j2].forEach((ref) => {
        if (!ref.current.lerped) ref.current.lerped = new THREE.Vector3().copy(ref.current.translation());
        const clampedDistance = Math.max(0.1, Math.min(1, ref.current.lerped.distanceTo(ref.current.translation())));
        ref.current.lerped.lerp(ref.current.translation(), delta * (minSpeed + clampedDistance * (maxSpeed - minSpeed)));
      });

      curve.points[0].copy(j3.current.translation());
      curve.points[1].copy(j2.current.lerped);
      curve.points[2].copy(j1.current.lerped);
      curve.points[3].copy(fixed.current.translation());

      if (lineGeometry.current && lineGeometry.current.setPoints) {
        lineGeometry.current.setPoints(curve.getPoints(32));
      }

      ang.copy(card.current.angvel());
      rot.copy(card.current.rotation());
      card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z });
    }
  });

  curve.curveType = 'chordal';
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;

  return (
    <>
      <group position={[anchorX, 4.1, 0]}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[0.5, 0, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1, 0, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1.5, 0, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[2, 0, 0]} ref={card} {...segmentProps} type={dragged ? 'kinematicPosition' : 'dynamic'}>
          <CuboidCollider args={[0.8, 1.125, 0.01]} />
          <group
            scale={2.25}
            position={[0, -1.2, -0.05]}
            onPointerOver={() => hover(true)}
            onPointerOut={() => hover(false)}
            onPointerUp={() => {
              drag(false);
            }}
            onPointerDown={(e: any) => {
              e.stopPropagation();
              drag(new THREE.Vector3().copy(e.point).sub(vec.copy(card.current.translation())));
            }}
          >
            <mesh geometry={nodes.card.geometry}>
              <meshPhysicalMaterial
                map={customCardTex || materials.base.map}
                map-anisotropy={16}
                clearcoat={1}
                clearcoatRoughness={0.15}
                roughness={0.28}
                metalness={0.35}
              />
            </mesh>
            <mesh geometry={nodes.clip.geometry} material={materials.metal} material-roughness={0.3} />
            <mesh geometry={nodes.clamp.geometry} material={materials.metal} />
          </group>
        </RigidBody>
      </group>
      <mesh ref={band}>
        <meshLineGeometry ref={lineGeometry} />
        <meshLineMaterial color="#D0FF71" depthTest={false} resolution={[1000, 1000]} useMap map={texture} repeat={[-3, 1]} lineWidth={0.85} />
      </mesh>
    </>
  );
}
