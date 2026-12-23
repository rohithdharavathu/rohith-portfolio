'use client';

/**
 * The Experience figures (brief 7.3): plain HTML bars with % widths, every bar carrying its value
 * as text. Each figure is a visual (data-img="chart"). Its bars (data-bar) sit at scaleX(0) while
 * the group around it is a skeleton and grow from the left when the group is filled: the grow
 * handle, in styles/effects.css. Each figure is one grid with a shared value column, so all its
 * bars run on tracks of one width and the before and after bars of a PACE row share one scale.
 * Owned by the Effects part.
 */
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { BuildVisual } from '@/components/build/Build';
import type { BeforeAfterRow, ExperienceFigure as Figure, LmsFigure, PaceFigure, QmonFigure } from '@/content/site';
import { cn } from '@/lib/cn';
import { visualForGroup } from '@/lib/sections';

const percent = (value: number) => `${Math.max(0, Math.min(100, value))}%`;

interface BarProps {
  /** Width of the bar on its track, in %. */
  readonly width: number;
  readonly tone?: 'before' | 'range';
  readonly children?: ReactNode;
}

function Bar({ width, tone, children }: BarProps) {
  return (
    <span className="chart__track" aria-hidden="true">
      <span
        className={cn('chart__bar', tone && `chart__bar--${tone}`)}
        data-bar=""
        style={{ '--bar': percent(width) } as CSSProperties}
      >
        {children}
      </span>
    </span>
  );
}

function QmonChart({ figure }: { readonly figure: QmonFigure }) {
  return (
    <div className="chart__grid">
      {figure.rows.map((row) => (
        <Fragment key={row.label}>
          <span className="chart__label">{row.label}</span>
          <Bar width={row.bar} />
          <b className="chart__value">{row.value}</b>
          {row.note ? <span className="chart__note">{row.note}</span> : null}
        </Fragment>
      ))}
    </div>
  );
}

/** Both bars of a row on one scale: the range top, the larger value, a share, or 24 hours. */
function rowWidths(row: BeforeAfterRow) {
  const top = row.after.upTo ?? Math.max(row.before.value, row.after.value);
  const scale = row.scale === 'share' ? 1 : row.scale === 'hours' ? 24 : top;
  return {
    before: (row.before.value / scale) * 100,
    after: (row.after.value / scale) * 100,
    extension: row.after.upTo ? ((row.after.upTo - row.after.value) / scale) * 100 : 0,
  };
}

function PaceChart({ figure }: { readonly figure: PaceFigure }) {
  return (
    <>
      <p className="chart__key" aria-hidden="true">
        <span className="chart__swatch chart__swatch--before" />
        {figure.before}
        <span className="chart__swatch" />
        {figure.after}
      </p>
      <div className="chart__grid">
        {figure.rows.map((row) => {
          const widths = rowWidths(row);
          const whole = widths.after + widths.extension;
          return (
            <Fragment key={row.label}>
              <span className="chart__label">{row.label}</span>
              <Bar width={widths.before} tone="before" />
              <small className="chart__value">
                <span className="sr-only">{figure.before} </span>
                {row.before.text}
              </small>
              {widths.extension > 0 ? (
                // The range: solid to its low end, a lighter extension to its top, grown as one bar.
                <Bar width={whole} tone="range">
                  <span className="chart__solid" style={{ width: percent((widths.after / whole) * 100) }} />
                  <span className="chart__extension" />
                </Bar>
              ) : (
                <Bar width={widths.after} />
              )}
              <small className="chart__value">
                <span className="sr-only">{figure.after} </span>
                {row.after.text}
              </small>
              {row.scale === 'hours' ? <span className="chart__axis" aria-hidden="true" /> : null}
            </Fragment>
          );
        })}
      </div>
    </>
  );
}

function LmsChart({ figure }: { readonly figure: LmsFigure }) {
  return (
    <div className="chart__grid">
      {figure.bars.map((bar) => (
        <Fragment key={bar.label}>
          <span className="chart__label">{bar.label}</span>
          <Bar width={bar.bar} tone={bar.value ? undefined : 'before'} />
          {bar.value ? <b className="chart__value">{bar.value}</b> : null}
        </Fragment>
      ))}
    </div>
  );
}

export interface ExperienceFigureProps {
  /** The Experience group the figure sits in: 'qmon', 'pace' or 'adaptive-lms'. */
  readonly group: string;
  readonly figure: Figure;
}

export function ExperienceFigure({ group, figure }: ExperienceFigureProps) {
  const visual = visualForGroup('experience', group);
  return (
    <BuildVisual section="experience" visual={visual.id} kind="chart" as="figure" className={cn('chart', `chart--${figure.kind}`)}>
      <figcaption className="chart__caption">{figure.caption}</figcaption>
      {figure.kind === 'qmon' ? <QmonChart figure={figure} /> : null}
      {figure.kind === 'pace' ? <PaceChart figure={figure} /> : null}
      {figure.kind === 'lms' ? <LmsChart figure={figure} /> : null}
    </BuildVisual>
  );
}
