// Kamera-Bedienung für Maus und Finger: ziehen = verschieben, Mausrad / zwei Finger = zoomen.
// Optional – ein Spiel mit eigener Bedienung braucht das nicht.
export function kameraBedienung(engine, opt = {}) {
  const c = engine.canvas, k = engine.kamera, zeiger = new Map(); let abstand = 0, bewegt = false;
  const ort = e => { const r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) * engine.dpr, y: (e.clientY - r.top) * engine.dpr }; };
  c.style.touchAction = 'none';
  c.addEventListener('pointerdown', e => { if (opt.taste !== undefined && e.pointerType === 'mouse' && e.button !== opt.taste) return; c.setPointerCapture(e.pointerId); zeiger.set(e.pointerId, ort(e)); bewegt = false; });
  c.addEventListener('pointermove', e => {
    const alt = zeiger.get(e.pointerId); if (!alt) return; const neu = ort(e); zeiger.set(e.pointerId, neu);
    if (zeiger.size === 1) { k.zx -= (neu.x - alt.x) / k.zoom; k.zy -= (neu.y - alt.y) / k.zoom; k.x = k.zx; k.y = k.zy; if (Math.abs(neu.x - alt.x) + Math.abs(neu.y - alt.y) > 2) bewegt = true; }
    else if (zeiger.size === 2) { const [a, b] = [...zeiger.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (abstand) k.zoomeUm((a.x + b.x) / 2, (a.y + b.y) / 2, d / abstand); abstand = d; }
  });
  const ende = e => { zeiger.delete(e.pointerId); abstand = 0; if (!bewegt && opt.klick) { const p = ort(e); opt.klick(k.zuWelt(p.x, p.y), e); } };
  c.addEventListener('pointerup', ende); c.addEventListener('pointercancel', e => { zeiger.delete(e.pointerId); abstand = 0; });
  c.addEventListener('wheel', e => { e.preventDefault(); const p = ort(e); k.zoomeUm(p.x, p.y, Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
}
