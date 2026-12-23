'use client';

/**
 * The one fixed overlay every agent element lives in (brief section 6): the three cursors, four
 * Claude subagent cursors and a container for the marquee and the dashed layout boxes.
 * pointer-events: none and aria-hidden. React renders the cursors once; the engine moves them
 * and writes their bubbles, and nothing else on the page (decision D3). The element's own
 * attributes tell CSS whether the engine is ready, how fast the transition runs and the gate
 * (components/tour/status.ts). Owned by the Tour engine part.
 */
import { memo } from 'react';
import { LogoBadge } from '@/components/ui/LogoBadge';
import type { AgentId } from '@/content/site';
import { useTour } from '@/lib/tour';
import { useLayerState } from './status';

/** The arrow pointer of brief section 4, the shape the welcome dialog's cursors use. */
const ARROW = 'M3 2.5 3 21 8.2 16.3 11.6 24 15 22.5 11.7 15 18.6 14.6Z';

const MAIN: readonly AgentId[] = ['codex', 'gemini', 'claude'];
const SUBAGENTS = [1, 2, 3, 4] as const;

/** Badge sizes of brief section 4: 28 px on the agents, 22 px on the subagents. */
const BADGE = 28;
const SUBAGENT_BADGE = 22;

function Cursor({ agent, subagent }: { readonly agent: AgentId; readonly subagent?: number }) {
  return (
    <div
      className="agent"
      data-cursor={subagent ? `subagent-${subagent}` : agent}
      data-agent={agent}
      data-subagent={subagent ? '' : undefined}
    >
      <svg className="agent__arrow" data-arrow="" viewBox="0 0 24 26" aria-hidden="true">
        <path d={ARROW} />
      </svg>
      <span className="agent__badge">
        <LogoBadge agent={agent} size={subagent ? SUBAGENT_BADGE : BADGE} decorative />
      </span>
      <span className="agent__bubble" data-bubble="" />
    </div>
  );
}

/** Rendered once: the engine owns these elements' styles and text from then on. */
const Cursors = memo(function Cursors() {
  return (
    <>
      <div className="agent-layer__overlays" data-overlays="" />
      {MAIN.map((agent) => (
        <Cursor key={agent} agent={agent} />
      ))}
      {SUBAGENTS.map((k) => (
        <Cursor key={k} agent="claude" subagent={k} />
      ))}
    </>
  );
});

export function AgentLayer() {
  const { gate } = useTour();
  const { engine, pace } = useLayerState();
  return (
    <div
      className="agent-layer"
      aria-hidden="true"
      data-agent-layer=""
      data-engine={engine}
      data-pace={pace}
      data-tour-gate={gate}
    >
      <Cursors />
    </div>
  );
}
