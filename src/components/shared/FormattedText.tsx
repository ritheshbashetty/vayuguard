'use client';

import React from 'react';

interface FormattedTextProps {
  text: string;
}

function renderInlineBold(line: string): React.ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="text-emerald-300 font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * Safe lightweight markdown renderer using pure React nodes (no dangerouslySetInnerHTML).
 */
export default function FormattedText({ text }: FormattedTextProps) {
  const lines = text.split('\n');

  return (
    <div className="markdown-content space-y-2 text-sm leading-relaxed">
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();
        if (!line) return <div key={index} className="h-1" />;
        if (line === '---') return <hr key={index} className="border-white/10 my-3" />;

        if (line.startsWith('### ')) {
          return (
            <h3 key={index} className="text-base font-semibold text-emerald-400 mt-3">
              {renderInlineBold(line.slice(4))}
            </h3>
          );
        }
        if (line.startsWith('## ')) {
          return (
            <h2 key={index} className="text-lg font-bold text-white mt-3">
              {renderInlineBold(line.slice(3))}
            </h2>
          );
        }
        if (line.startsWith('# ')) {
          return (
            <h1 key={index} className="text-xl font-bold text-white mt-3">
              {renderInlineBold(line.slice(2))}
            </h1>
          );
        }
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <div key={index} className="flex items-start space-x-2 pl-2 text-gray-200">
              <span aria-hidden="true" className="text-emerald-400 mt-0.5">
                •
              </span>
              <span>{renderInlineBold(line.slice(2))}</span>
            </div>
          );
        }

        return (
          <p key={index} className="text-gray-200">
            {renderInlineBold(line)}
          </p>
        );
      })}
    </div>
  );
}
