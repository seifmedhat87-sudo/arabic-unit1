'use client';

import type { MindMapNode } from '@/content/types';

function Node({ node, depth }: { node: MindMapNode; depth: number }) {
  return (
    <li className={depth === 0 ? '' : 'border-r pr-3'} style={{ borderColor: 'var(--line)' }}>
      <div
        className={`rounded-xl px-3 py-1.5 text-[14px] font-bold ${
          depth === 0 ? 'bg-brand-600 text-white' : depth === 1 ? 'bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-100' : ''
        }`}
        style={depth > 1 ? { color: 'var(--ink)' } : undefined}
      >
        {node.label}
      </div>
      {node.note ? (
        <p className="mb-1 mt-1 text-[12px] leading-6" style={{ color: 'var(--ink-2)' }}>
          {node.note}
        </p>
      ) : null}
      {node.children?.length ? (
        <ul className="mt-1 space-y-1.5">
          {node.children.map((c, i) => (
            <Node key={i} node={c} depth={depth + 1} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function MindMap({ root }: { root: MindMapNode }) {
  return (
    <ul className="space-y-2">
      <Node node={root} depth={0} />
    </ul>
  );
}
