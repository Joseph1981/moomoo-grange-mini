import { useState } from 'react';
import type { TeachingMoment } from '../types';

interface Props {
  moments: TeachingMoment[];
  currentUser: string;
}

const userCharacter: Record<string, { name: string; emoji: string }> = {
  sharon: { name: 'Sylveon', emoji: '🎀' },
  erin: { name: 'Eevee', emoji: '🌟' },
};

export default function TeachingPanel({ moments, currentUser }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const char = userCharacter[currentUser];

  if (moments.length === 0) {
    return (
      <div className="flex items-center justify-center h-full bg-moo-ivory text-moo-brown-light">
        <div className="text-center">
          <p className="text-4xl mb-3">{char.emoji}</p>
          <p className="text-sm font-medium">
            {char.name}과 함께 배우는 시간!
          </p>
          <p className="text-xs text-moo-brown-light mt-1">
            프로젝트를 만들면 여기에 배움 카드가 나타나요
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full p-5 gap-3 overflow-y-auto bg-moo-ivory">
      <h3 className="text-xs font-bold text-moo-brown-light uppercase tracking-wider">
        {char.emoji} {char.name}의 배움 노트 ({moments.length})
      </h3>
      {moments.map((moment, i) => (
        <div
          key={`${moment.concept}-${i}`}
          className="bg-moo-milk rounded-moo p-4 border border-moo-ivory-dark teaching-slide-in"
          style={{ animationDelay: `${i * 0.08}s` }}
        >
          <h4 className="font-heading-ko text-base font-bold text-moo-brown mb-1.5">
            {moment.headline}
          </h4>
          <p className="text-sm text-moo-brown-light leading-relaxed">
            {moment.explanation}
          </p>
          {moment.tellMeMore && (
            <>
              <button
                onClick={() => setExpanded(expanded === moment.concept ? null : moment.concept)}
                className="mt-2 text-xs text-moo-gold hover:text-moo-ranch transition-colors cursor-pointer font-medium"
              >
                {expanded === moment.concept ? '▾ 접기' : '▸ 더 알고 싶어!'}
              </button>
              {expanded === moment.concept && (
                <p className="mt-2 text-xs text-moo-brown-light leading-relaxed bg-moo-ivory rounded-moo-sm p-3 border border-moo-ivory-dark">
                  {moment.tellMeMore}
                </p>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
