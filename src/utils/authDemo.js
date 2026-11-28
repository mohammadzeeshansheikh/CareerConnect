// Demonstration-only hash helper.
// Production applications must hash passwords on a secure backend (e.g., bcrypt/argon2)
// and enforce authentication via HTTP-only cookies or signed server tokens.
export function hashDemoCredential(input) {
  const salted = `cc_demo_v1::${String(input || '')}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < salted.length; i += 1) {
    const code = salted.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `demo_${part1}${part2}`;
}
