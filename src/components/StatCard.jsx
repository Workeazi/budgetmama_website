import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

function useCountUp(target, duration = 1000) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const isNum = !isNaN(parseFloat(target));
    if (!isNum) { el.textContent = target; return; }
    const end = parseFloat(target);
    const isFloat = String(target).includes('.');
    const start = 0;
    const startTime = performance.now();
    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = start + (end - start) * ease;
      el.textContent = isFloat ? current.toFixed(2) : Math.floor(current).toLocaleString();
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }, [target]);
  return ref;
}

const gradients = [
  ['#6366f1','#4f46e5'],
  ['#10b981','#059669'],
  ['#f59e0b','#d97706'],
  ['#3b82f6','#2563eb'],
  ['#8b5cf6','#7c3aed'],
  ['#ef4444','#dc2626'],
  ['#06b6d4','#0891b2'],
  ['#ec4899','#db2777'],
];

export default function StatCard({ label, value, icon: Icon, index = 0, to }) {
  const countRef = useCountUp(value ?? 0);
  const [c1, c2] = gradients[index % gradients.length];
  const navigate = useNavigate();
  return (
    <div 
      className={`stat-card slide-up ${to ? 'clickable' : ''}`}
      onClick={to ? () => navigate(to) : undefined}
      style={{ cursor: to ? 'pointer' : 'default', transition: 'transform 0.2s, box-shadow 0.2s' }}
    >
      <div className="stat-icon" style={{ background: `linear-gradient(135deg, ${c1}22, ${c2}33)` }}>
        {Icon && <Icon size={22} style={{ color: c1 }} />}
      </div>
      <div className="stat-content">
        <div className="stat-label">{label}</div>
        <div className="stat-value" ref={countRef}>0</div>
      </div>
    </div>
  );
}
