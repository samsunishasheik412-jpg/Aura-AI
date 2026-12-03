import React, { useState } from 'react';
import { Check, Copy, Eye, EyeOff } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  progressiveHints?: boolean;
}

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches `code`, **bold**, *italic*
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={keyIdx++}
          className="rounded bg-sky-50 px-1.5 py-0.5 font-mono text-[0.875em] text-violet-800 dark:bg-slate-800 dark:text-sky-300"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={keyIdx++} className="font-semibold text-slate-900 dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={keyIdx++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

interface CodeBlockProps {
  language: string;
  code: string;
}

function CodeBlock({ language, code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-slate-200 bg-[#0F172A] text-slate-100 dark:border-slate-700">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs text-slate-400">
        <span className="font-mono font-medium tracking-wide text-sky-300">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

interface ParsedBlock {
  type: 'heading' | 'paragraph' | 'list' | 'ordered-list' | 'code' | 'blockquote';
  level?: number;
  text?: string;
  items?: string[];
  language?: string;
}

function parseBlocks(markdown: string): ParsedBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: ParsedBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const language = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // Skip closing fence
      blocks.push({ type: 'code', language, text: codeLines.join('\n') });
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Heading
    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(line.trim());
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      });
      i++;
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, '').trim());
        i++;
      }
      blocks.push({ type: 'list', items });
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, '').trim());
        i++;
      }
      blocks.push({ type: 'ordered-list', items });
      continue;
    }

    // Blockquote
    if (line.trim().startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'blockquote', text: quoteLines.join(' ') });
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !/^(#{1,3})\s+/.test(lines[i].trim()) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith('>')
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
    }
  }

  return blocks;
}

function renderBlock(block: ParsedBlock, idx: number) {
  switch (block.type) {
    case 'code':
      return <CodeBlock key={idx} language={block.language || ''} code={block.text || ''} />;
    case 'heading': {
      if (block.level === 1) {
        return (
          <h2
            key={idx}
            className="mt-6 mb-2.5 text-xl font-bold tracking-tight text-slate-900 first:mt-0 dark:text-white"
          >
            {renderInline(block.text || '')}
          </h2>
        );
      }
      if (block.level === 2) {
        return (
          <h3
            key={idx}
            className="mt-6 mb-2 border-b border-slate-200/80 pb-1.5 text-lg font-semibold tracking-tight text-violet-900 first:mt-0 dark:border-slate-800 dark:text-sky-300"
          >
            {renderInline(block.text || '')}
          </h3>
        );
      }
      return (
        <h4
          key={idx}
          className="mt-4 mb-1.5 text-base font-semibold text-slate-900 first:mt-0 dark:text-slate-100"
        >
          {renderInline(block.text || '')}
        </h4>
      );
    }
    case 'list':
      return (
        <ul
          key={idx}
          className="my-3 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300"
        >
          {(block.items || []).map((item, itemIdx) => (
            <li key={itemIdx}>{renderInline(item.replace(/^\[ \]\s*/, ''))}</li>
          ))}
        </ul>
      );
    case 'ordered-list':
      return (
        <ol
          key={idx}
          className="my-3 list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300"
        >
          {(block.items || []).map((item, itemIdx) => (
            <li key={itemIdx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
    case 'blockquote':
      return (
        <blockquote
          key={idx}
          className="my-3 rounded-lg border border-sky-200 bg-sky-50/70 px-4 py-3 text-[15px] leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300"
        >
          {renderInline(block.text || '')}
        </blockquote>
      );
    case 'paragraph':
    default:
      return (
        <p
          key={idx}
          className="my-2.5 text-[15px] leading-[1.68] text-slate-700 first:mt-0 last:mb-0 dark:text-slate-300"
        >
          {renderInline(block.text || '')}
        </p>
      );
  }
}

export function MarkdownRenderer({ content, progressiveHints = false }: MarkdownRendererProps) {
  const [revealedSections, setRevealedSections] = useState<Record<string, boolean>>({});
  const blocks = parseBlocks(content);

  if (!progressiveHints) {
    return <div className="max-w-none">{blocks.map((block, idx) => renderBlock(block, idx))}</div>;
  }

  // Group blocks under collapsible sections for Hint 1, Hint 2, Complete Solution, Line-by-Line Explanation
  const spoilerKeywords = ['hint 1', 'hint 2', 'complete solution', 'line-by-line explanation'];
  const groups: Array<{ title: string | null; isSpoiler: boolean; blocks: ParsedBlock[] }> = [];
  let currentGroup: { title: string | null; isSpoiler: boolean; blocks: ParsedBlock[] } = {
    title: null,
    isSpoiler: false,
    blocks: [],
  };

  for (const block of blocks) {
    if (block.type === 'heading' && block.text) {
      const lower = block.text.toLowerCase();
      const isSpoiler = spoilerKeywords.some((kw) => lower.includes(kw));
      if (isSpoiler) {
        if (currentGroup.blocks.length > 0 || currentGroup.title) {
          groups.push(currentGroup);
        }
        currentGroup = { title: block.text, isSpoiler: true, blocks: [block] };
        continue;
      } else if (currentGroup.isSpoiler) {
        groups.push(currentGroup);
        currentGroup = { title: null, isSpoiler: false, blocks: [block] };
        continue;
      }
    }
    currentGroup.blocks.push(block);
  }
  if (currentGroup.blocks.length > 0 || currentGroup.title) {
    groups.push(currentGroup);
  }

  const toggleReveal = (key: string) => {
    setRevealedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-4">
      {groups.map((group, gIdx) => {
        if (!group.isSpoiler || !group.title) {
          return <div key={gIdx}>{group.blocks.map((b, bIdx) => renderBlock(b, bIdx))}</div>;
        }
        const key = `${gIdx}-${group.title}`;
        const isOpen = Boolean(revealedSections[key]);
        return (
          <div
            key={key}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60"
          >
            <div className="flex items-center justify-between gap-4">
              <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                {group.title}
              </span>
              <button
                type="button"
                onClick={() => toggleReveal(key)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-white px-3 py-1.5 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 dark:border-violet-800/70 dark:bg-slate-800 dark:text-violet-300 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                {isOpen ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    <span>Reveal</span>
                  </>
                )}
              </button>
            </div>
            {isOpen && (
              <div className="mt-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                {group.blocks.slice(1).map((b, bIdx) => renderBlock(b, bIdx))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
