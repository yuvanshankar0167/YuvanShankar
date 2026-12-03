import { text, surface, label } from './helpers.js?v=5';

export default {
  enabled: true,
  minHeight: 'calc(100svh - var(--nav-height))',
  surface: surface({
    background: ['#2f3136'],
    image: { enabled: true, src: 'assets/images/bmw-m3-e30/r5.jpg', alt: '', position: 'center 54%', fit: 'cover', opacity: 0.72 },
    overlay: { enabled: true, background: ['#26282ce6', '#2f3136a8', '#27292de8'], backgroundAngle: 180, opacity: 0.88 },
  }),
  textGroup: {
    enabled: true,
    gap: '0.9rem',
    first: text('3D HARD-SURFACE & Environment ARTIST', { ...label, fontSize: 'clamp(0.82rem, 1.35vw, 1.05rem)', letterSpacing: '0.3em', color: '#e6e8ed' }),
    second: text('Yuvan Shankar', { fontSize: 'clamp(3.2rem, 9.2vw, 8.2rem)', fontWeight: 600, lineHeight: 0.98, letterSpacing: '-0.05em', color: '#ffffff' }),
    subtitle: text('Automotive & hard-surface 3D modeling built in Autodesk Maya — featuring Sketchfab 3D showcases and studio renders.', { fontSize: 'clamp(1rem, 1.35vw, 1.18rem)', lineHeight: 1.65, color: '#e4e7ec' }),
  },
  cta: {
    enabled: true,
    primary: { label: text('View Selected Work', { fontSize: '0.92rem', fontWeight: 600 }), href: '#projects' },
    secondary: { label: text('ArtStation Profile', { fontSize: '0.92rem', fontWeight: 500 }), href: 'https://www.artstation.com/yuvan_shankar_v', external: true },
  },
  cornerNote: text('3d HARD-SURFACE · Environment · ARTIST', { ...label, fontSize: '0.78rem', color: '#e4e7ec' }),
  scrollCue: { ...text('Scroll to work', { ...label, fontSize: '0.8rem', color: '#ffffff' }), enabled: true, target: 'projects' },
  socials: {
    enabled: true,
    gap: 10,
    size: 42,
    iconSize: 19,
    iconColor: '#ffffff',
    backgroundColor: '#363940d9',
    borderColor: '#ffffff3d',
    borderWidth: 1,
    borderRadius: 8,
    hoverBackground: '#ffffff',
    hoverColor: '#26282c',
    items: [
      { enabled: true, label: 'ArtStation', icon: 'artstation', href: 'https://www.artstation.com/yuvan_shankar_v' },
      // Add your Sketchfab profile URL below and set enabled: true
      { enabled: false, label: 'Sketchfab', icon: 'sketchfab', href: 'https://sketchfab.com/' },
      { enabled: true, label: 'Email', icon: 'mail', href: 'mailto:yuvanshankar0167@gmail.com' },
    ],
  },
  email: {
    ...text('yuvanshankar0167@gmail.com', { fontSize: '0.92rem', color: '#ffffff' }),
    enabled: true,
    address: 'yuvanshankar0167@gmail.com',
    subject: '3D Portfolio Inquiry',
  },
};
