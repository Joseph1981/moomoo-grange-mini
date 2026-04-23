import { useState } from 'react';

interface Props {
  previewUrl: string | null;
  files: Record<string, string>;
  sessionId: string | null;
}

export default function PreviewPanel({ previewUrl, files, sessionId }: Props) {
  const [activeFile, setActiveFile] = useState<string | null>(null);
  const fileNames = Object.keys(files);

  if (!previewUrl && fileNames.length === 0) {
    return (
      <div className="flex items-center justify-center h-full bg-moo-ivory text-moo-brown-light">
        <div className="text-center">
          <p className="text-4xl mb-3">🖥️</p>
          <p className="text-sm font-medium">완성된 프로젝트가 여기에 나타나요!</p>
        </div>
      </div>
    );
  }

  const fullPreviewUrl = sessionId ? `/api/sessions/${sessionId}/preview` : null;

  return (
    <div className="flex flex-col h-full bg-moo-ivory">
      {/* Tab bar */}
      <div className="flex items-center bg-moo-milk border-b border-moo-ivory-dark px-3 gap-1 overflow-x-auto shrink-0">
        {fullPreviewUrl && (
          <button
            onClick={() => setActiveFile(null)}
            className={`px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeFile === null
                ? 'text-moo-ranch border-b-2 border-moo-ranch'
                : 'text-moo-brown-light hover:text-moo-brown'
            }`}
          >
            🖥️ 미리보기
          </button>
        )}
        {fileNames.map(name => (
          <button
            key={name}
            onClick={() => setActiveFile(name)}
            className={`px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeFile === name
                ? 'text-moo-ranch border-b-2 border-moo-ranch'
                : 'text-moo-brown-light hover:text-moo-brown'
            }`}
          >
            {name.endsWith('.html') ? '📄' : name.endsWith('.css') ? '🎨' : name.endsWith('.js') ? '⚡' : '📋'}{' '}
            {name}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeFile === null && fullPreviewUrl ? (
          <iframe
            src={fullPreviewUrl}
            className="w-full h-full bg-moo-milk"
            sandbox="allow-scripts allow-same-origin"
            title="프로젝트 미리보기"
          />
        ) : activeFile && files[activeFile] ? (
          <pre className="p-4 text-xs font-mono text-moo-brown overflow-auto h-full bg-moo-milk">
            {files[activeFile]}
          </pre>
        ) : (
          <div className="flex items-center justify-center h-full text-moo-brown-light">
            <p className="text-sm">탭을 눌러서 내용을 확인해봐!</p>
          </div>
        )}
      </div>
    </div>
  );
}
