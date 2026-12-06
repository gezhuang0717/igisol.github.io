const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../static/js/trap-motion.js');

test('signed axial velocity agrees with a centered position derivative, including drag', () => {
  for (const ratio of [2, 18, 200]) for (const gamma of [0, .08, .2]) {
    const f=M.modes(ratio), h=1e-6;
    const ion=t=>({plus:[.25,0],minus:[.70,0],axial:.65*Math.exp(-gamma*t/2),phz:.28});
    const z=t=>M.point(ion(t),f,t)[2];
    for (const t of [0, 1.5, 3]) {
      const numerical=(z(t+h)-z(t-h))/(2*h);
      assert.ok(Math.abs(numerical-M.axialVelocity(ion(t),f,t,gamma))<1e-8);
    }
  }
});
test('axial amplitude is independent of radial motion; quarter period has peak speed', () => {
  const f=M.modes(18), t=Math.PI/(2*f.wz), ion={plus:[.25,0],minus:[.70,0],axial:.65,phz:0};
  assert.ok(Math.abs(M.axialVelocity(ion,f,t)+1.17)<1e-12);
  const flat={...ion,axial:0};
  assert.deepEqual(M.point(ion,f,t).slice(0,2),M.point(flat,f,t).slice(0,2));
  assert.equal(Math.abs(M.axialVelocity(flat,f,t)),0);
});
