import { useState } from 'react';
import type { Phase, NuggetSpec } from '../types';

interface Props {
  phase: Phase;
  spec: NuggetSpec | null;
  currentUser: string;
  onGo: () => void;
  onReset: () => void;
  onSwitchUser: (user: string) => void;
}

const userProfiles: Record<string, { emoji: string; label: string }> = {
  sharon: { emoji: '🎀', label: '샤론 (Sylveon)' },
  erin: { emoji: '🌟', label: '에린 (Eevee)' },
};

export default function Header({ phase, spec, currentUser, onGo, onReset, onSwitchUser }: Props) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const isReady = spec !== null && spec.goal.length > 0 && spec.requirements.length > 0;
  const isBuilding = phase !== 'idle' && phase !== 'done';
  const isDone = phase === 'done';
  const profile = userProfiles[currentUser];

  return (
    <header className="bg-moo-milk border-b border-moo-ivory-dark px-5 py-2.5 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🐄</span>
          <h1 className="font-heading-ko text-xl font-bold text-moo-ranch">
            MooMoo Grange <span className="font-heading-en text-moo-gold">mini</span>
          </h1>
        </div>

        {/* User switcher */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-1.5 bg-moo-ivory px-3 py-1 rounded-pill text-sm text-moo-brown hover:bg-moo-ivory-dark transition-colors cursor-pointer"
          >
            <span>{profile.emoji}</span>
            <span className="font-medium">{profile.label}</span>
            <span className="text-xs text-moo-brown-light">▾</span>
          </button>
          {showUserMenu && (
            <div className="absolute top-full left-0 mt-1 bg-moo-milk border border-moo-ivory-dark rounded-moo-sm shadow-lg z-50 overflow-hidden">
              {Object.entries(userProfiles).map(([key, { emoji, label }]) => (
                <button
                  key={key}
                  onClick={() => { onSwitchUser(key); setShowUserMenu(false); }}
                  className={`w-full px-4 py-2 text-sm text-left flex items-center gap-2 hover:bg-moo-gold-muted transition-colors cursor-pointer ${
                    currentUser === key ? 'bg-moo-sage-muted font-medium' : ''
                  }`}
                >
                  <span>{emoji}</span>
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {phase === 'idle' && (
          <span className={`text-xs px-3 py-1 rounded-pill font-medium ${
            isReady
              ? 'bg-moo-sage-muted text-moo-ranch'
              : 'bg-moo-gold-muted text-moo-gold'
          }`}>
            {isReady ? '준비 완료!' : '목표에 기능을 추가해봐!'}
          </span>
        )}

        {isBuilding && (
          <span className="text-xs px-3 py-1 rounded-pill bg-moo-gold-muted text-moo-gold font-medium phase-pulse">
            만드는 중...
          </span>
        )}

        {isDone ? (
          <button
            onClick={onReset}
            className="px-4 py-1.5 rounded-pill bg-moo-ivory border border-moo-ivory-dark text-sm font-medium text-moo-brown hover:bg-moo-ivory-dark transition-colors cursor-pointer"
          >
            새 프로젝트
          </button>
        ) : (
          <button
            onClick={onGo}
            disabled={!isReady || isBuilding}
            className={`px-6 py-1.5 rounded-pill text-sm font-bold transition-all ${
              isReady && !isBuilding
                ? 'bg-moo-ranch text-moo-milk hover:bg-moo-ranch-light shadow-md cursor-pointer'
                : 'bg-moo-ivory-dark text-moo-brown-light cursor-not-allowed'
            }`}
          >
            {isBuilding ? '만드는 중...' : '출발! 🚀'}
          </button>
        )}
      </div>
    </header>
  );
}
