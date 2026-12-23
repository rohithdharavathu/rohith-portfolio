/**
 * A round badge holding an agent's official logo on a ring in the agent's colour (brief
 * section 4), or the "RD" ink badge for Rohith. The logos are the JPGs Rohith supplied, served
 * unoptimized and unmodified; object-fit: cover makes the Claude file a black disc inside its
 * violet ring (decision D11).
 */
import Image from 'next/image';
import type { CSSProperties } from 'react';
import { site, type AgentId } from '@/content/site';
import { cn } from '@/lib/cn';

export interface LogoBadgeProps {
  readonly agent: AgentId | 'me';
  /** Diameter in px: 28 on cursors, 22 on subagents, 24 in the legend, 38 in How this site was built. */
  readonly size?: number;
  /** Hide the badge from screen readers when text next to it already names the agent. */
  readonly decorative?: boolean;
  /** Marks the badge the agent docks into at the end of a build ("Built by" strip). */
  readonly dock?: boolean;
  readonly className?: string;
}

export function LogoBadge({ agent, size = 28, decorative = false, dock = false, className }: LogoBadgeProps) {
  const label = agent === 'me' ? site.selfWritten.me : site.selfWritten.agentNames[agent];
  const style = { '--badge-size': `${size}px` } as CSSProperties;
  return (
    <span
      className={cn('logo-badge', `logo-badge--${agent}`, className)}
      style={style}
      data-agent={agent}
      data-dock={dock ? agent : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
    >
      {agent === 'me' ? (
        <span className="logo-badge__ink" aria-hidden="true">
          {site.about.howBuilt.meBadge}
        </span>
      ) : (
        <Image
          src={site.assets.logos[agent].src}
          width={site.assets.logos[agent].width}
          height={site.assets.logos[agent].height}
          alt=""
          unoptimized
          className="logo-badge__img"
        />
      )}
    </span>
  );
}
