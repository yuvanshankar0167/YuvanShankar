// Every text object exposes these properties. Add overrides in the second argument:
// text('Hello', { fontFamily: 'Georgia, serif', fontSize: '3rem', color: '#ffffff' }).
// null means inherit the site-wide font family. CSS units such as rem, px, clamp() work.
export function text(value, overrides = {}) {
  return {
    enabled: true,
    text: value,
    fontFamily: null,
    // Optional: fontSize, fontWeight, fontStyle, lineHeight, letterSpacing,
    // textTransform, textDecoration, textAlign, color, opacity.
    // Omitted properties inherit the relevant shared style or the CSS baseline.
    ...overrides,
  };
}

export function surface(overrides = {}) {
  return {
    enabled: true,
    background: ['#171716'],
    backgroundAngle: 135,
    image: {
      enabled: false,
      src: '',
      alt: '',
      position: 'center',
      fit: 'cover',
      opacity: 1,
    },
    overlay: {
      enabled: false,
      background: ['#101010'],
      backgroundAngle: 90,
      opacity: 0.6,
    },
    ...overrides,
  };
}

export const heading = { fontSize: 'clamp(2.6rem, 5vw, 5rem)', fontWeight: 500, lineHeight: 1.05, letterSpacing: '-0.055em' };
export const label = { fontSize: '0.875rem', fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', lineHeight: 1.4 };
