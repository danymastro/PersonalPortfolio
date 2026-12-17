import { T } from '../i18n/site';
import { useEffect, useState } from 'react';
// @ts-expect-error JSX component from @react-bits/Lanyard-JS-CSS
import Lanyard from './Lanyard';

function makeBadgeDataUrls(photo?: HTMLImageElement): { front: string; back: string } {
  // Front face (portrait 768x1080)
  const fc = document.createElement('canvas');
  fc.width = 768;
  fc.height = 1080;
  const f = fc.getContext('2d')!;

  const grad = f.createLinearGradient(0, 0, 768, 1080);
  grad.addColorStop(0, '#13233A');
  grad.addColorStop(0.55, '#0D1726');
  grad.addColorStop(1, '#09101C');
  f.fillStyle = grad;
  f.fillRect(0, 0, 768, 1080);

  // Subtle grid pattern
  f.strokeStyle = 'rgba(255,248,236,0.04)';
  f.lineWidth = 1;
  for (let x = 0; x < 768; x += 48) {
    f.beginPath();
    f.moveTo(x, 0);
    f.lineTo(x, 1080);
    f.stroke();
  }
  for (let y = 0; y < 1080; y += 48) {
    f.beginPath();
    f.moveTo(0, y);
    f.lineTo(768, y);
    f.stroke();
  }

  // Top color accent strip
  const bar = f.createLinearGradient(0, 0, 768, 0);
  bar.addColorStop(0, '#D0FF71');
  bar.addColorStop(0.5, '#38BDF8');
  bar.addColorStop(1, '#FF6B4A');
  f.fillStyle = bar;
  f.fillRect(0, 0, 768, 28);

  // Header labels (leaving room for top lanyard slot)
  f.fillStyle = '#D0FF71';
  f.font = '800 30px "Bricolage Grotesque", system-ui, sans-serif';
  f.textAlign = 'center';
  f.fillText('WEB SUMMIT · LISBON', 384, 150);

  f.fillStyle = 'rgba(255,248,236,0.68)';
  f.font = '600 22px "Geist", system-ui, sans-serif';
  f.fillText('ALPHA STARTUP · STARTUP SHOWCASE', 384, 190);

  // Circular photo
  if (photo) {
    f.save();
    f.beginPath();
    f.arc(384, 415, 160, 0, Math.PI * 2);
    f.closePath();
    f.clip();
    const m = Math.min(photo.width, photo.height);
    f.drawImage(photo, (photo.width - m) / 2, (photo.height - m) / 2, m, m, 224, 255, 320, 320);
    f.restore();
  }
  f.strokeStyle = '#D0FF71';
  f.lineWidth = 10;
  f.beginPath();
  f.arc(384, 415, 165, 0, Math.PI * 2);
  f.stroke();

  // Name
  f.fillStyle = '#FFF8EC';
  f.font = '800 58px "Bricolage Grotesque", system-ui, sans-serif';
  f.fillText('DANILO', 384, 668);
  f.fillText('MASTROPAOLO', 384, 734);

  // Role pill
  f.fillStyle = '#D0FF71';
  f.beginPath();
  f.roundRect(144, 780, 480, 68, 34);
  f.fill();
  f.fillStyle = '#13233A';
  f.font = '800 28px "Bricolage Grotesque", system-ui, sans-serif';
  f.fillText('FOUNDER · VIBESOUT', 384, 824);

  // Footer
  f.fillStyle = 'rgba(255,248,236,0.6)';
  f.font = '600 22px ui-monospace, monospace';
  f.fillText('CAMPOBASSO  →  WORLDWIDE', 384, 914);

  // Barcode
  f.fillStyle = 'rgba(255,255,255,0.82)';
  for (let i = 0; i < 48; i++) {
    const w = i % 4 === 0 ? 7 : i % 2 === 0 ? 4 : 2;
    f.fillRect(114 + i * 11.4, 950, w, 74);
  }

  // Back face
  const bc = document.createElement('canvas');
  bc.width = 768;
  bc.height = 1080;
  const b = bc.getContext('2d')!;
  b.fillStyle = '#0F1A2C';
  b.fillRect(0, 0, 768, 1080);
  b.fillStyle = bar;
  b.fillRect(0, 0, 768, 28);
  b.textAlign = 'center';
  b.fillStyle = '#D0FF71';
  b.font = '800 72px "Bricolage Grotesque", system-ui, sans-serif';
  b.fillText('VIBESOUT', 384, 480);
  b.fillStyle = '#FFF8EC';
  b.font = '600 28px "Geist", system-ui, sans-serif';
  b.fillText(T('Il social layer degli eventi reali', 'The social layer for real-world events'), 384, 540);
  b.fillStyle = '#38BDF8';
  b.font = '700 26px ui-monospace, monospace';
  b.fillText('vibesout.com', 384, 610);
  b.fillStyle = 'rgba(255,248,236,0.5)';
  b.font = '600 22px "Geist", system-ui, sans-serif';
  b.fillText('SPEAKER · STARTUP SHOWCASE', 384, 880);
  b.fillText('OCT 2026 · LISBON', 384, 920);

  return {
    front: fc.toDataURL('image/png'),
    back: bc.toDataURL('image/png'),
  };
}

export function DaniloLanyard() {
  const [faces, setFaces] = useState<{ front: string; back: string } | null>(null);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 860 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 860);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setFaces(makeBadgeDataUrls(img));
    img.onerror = () => setFaces(makeBadgeDataUrls());
    img.src = '/danilo-profile.jpg';
  }, []);

  if (!faces) return null;

  return (
    <Lanyard
      frontImage={faces.front}
      backImage={faces.back}
      cardColor="#13233A"
      orientation="portrait"
      finish="glossy"
      cornerRadius={0.28}
      size={isMobile ? 0.62 : 0.29}
      anchor={isMobile ? 'center' : 0.72}
      anchorY={isMobile ? null : 0.112}
      strapLength={isMobile ? 0.42 : 0.24}
      strapColor="#13233A"
      strapWidth={0.56}
      metal="gold"
      gravity={1}
      damping={0.45}
      elasticity={0.5}
      breeze={0.35}
      interactive={true}
      passThrough={!isMobile}
      intro={true}
    />
  );
}
