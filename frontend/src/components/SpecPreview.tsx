import type { NuggetSpec } from '../types';

interface Props {
  spec: NuggetSpec | null;
}

export default function SpecPreview({ spec }: Props) {
  if (!spec) {
    return (
      <div className="p-4 text-moo-brown-light text-sm">
        <p>목표 블록을 추가해서 프로젝트 설계를 시작해봐!</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-3 overflow-y-auto h-full">
      <div>
        <h4 className="text-xs font-bold text-moo-brown-light uppercase tracking-wider">목표</h4>
        <p className="text-sm text-moo-brown font-medium">{spec.goal}</p>
        {spec.description && (
          <p className="text-xs text-moo-brown-light mt-0.5">{spec.description}</p>
        )}
      </div>

      {spec.requirements.length > 0 && (
        <div>
          <h4 className="text-xs font-bold text-moo-brown-light uppercase tracking-wider">필요한 것들</h4>
          <ul className="mt-1 space-y-1">
            {spec.requirements.map((r, i) => (
              <li key={i} className="text-xs text-moo-brown flex items-start gap-1.5">
                <span className={r.type === 'feature' ? 'text-moo-sage' : 'text-moo-gold'}>
                  {r.type === 'feature' ? '✨' : '🔒'}
                </span>
                {r.description}
              </li>
            ))}
          </ul>
        </div>
      )}

      {spec.tests.length > 0 && (
        <div>
          <h4 className="text-xs font-bold text-moo-brown-light uppercase tracking-wider">테스트</h4>
          <ul className="mt-1 space-y-1">
            {spec.tests.map((t, i) => (
              <li key={i} className="text-xs text-moo-brown">
                <span className="text-moo-brown">🧪</span>{' '}
                만약 {t.when} → 그러면 {t.then}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h4 className="text-xs font-bold text-moo-brown-light uppercase tracking-wider">도구</h4>
        <p className="text-xs text-moo-brown mt-0.5">
          {spec.framework === 'vanilla' ? '🌐 HTML/CSS/JS' :
           spec.framework === 'p5' ? '🎨 p5.js' :
           spec.framework === 'phaser' ? '🎮 Phaser' : '📦 없음'}
        </p>
      </div>

      <div>
        <h4 className="text-xs font-bold text-moo-brown-light uppercase tracking-wider">발사</h4>
        <p className="text-xs text-moo-brown mt-0.5">
          {spec.deployment.target === 'web' ? '🚀 웹 미리보기' : '💻 콘솔'}
        </p>
      </div>
    </div>
  );
}
