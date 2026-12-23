'use client';

/**
 * Intro (02-CONTENT.md section 6). The two lines, the button and caption, the legend and the
 * portrait render from the intro's build state; the tour engine types the lines, reveals the
 * button and legend, and clears the intro by advancing that state (decision D3). Gemini's drag
 * moves the outer wrapper of the button: this file renders data-away from the build state, and
 * the tour engine draws the drag in styles/tour-engine.css. The magnet moves the inner button.
 *
 * Each line keeps its final size while it is typed or deleted (decision D39): the line lays its
 * full text out invisibly from data-reserve, and the typed text sits in the same grid cell. The
 * caret sits in a box of no width, so a caret at the end of a full line cannot wrap it.
 */
import { BuildSection } from '@/components/build/Build';
import { PortraitSlot } from '@/components/fx/PortraitSlot';
import { LogoBadge } from '@/components/ui/LogoBadge';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { site } from '@/content/site';
import { shownText, useBuild } from '@/lib/build-state';
import { useTour } from '@/lib/tour';

const { intro } = site;

interface IntroLineProps {
  readonly line: 1 | 2;
  readonly full: string;
  readonly shown: string;
  readonly caret: boolean;
  readonly highlight?: boolean;
}

function IntroLine({ line, full, shown, caret, highlight = false }: IntroLineProps) {
  return (
    <span className="intro__line" data-reserve={full}>
      <span className="intro__shown">
        <span data-intro-line={line} data-highlight={highlight || undefined}>
          {shown}
          {caret ? (
            <span className="intro__caret">
              <span className="build-caret" aria-hidden="true" />
            </span>
          ) : null}
        </span>
      </span>
    </span>
  );
}

export function Intro() {
  const { go, skip } = useTour();
  const state = useBuild('intro');
  const final = state.phase === 'final';
  const line1 = shownText(state, intro.line1, 0);
  const line2 = state.remaining === null ? shownText(state, intro.line2, 1) : intro.line2.slice(0, state.remaining);
  const caretOnLine1 = state.caret && line1.length < intro.line1.length;
  const ctaShown = final || state.cta;
  const legendShown = final || state.legend;

  return (
    <BuildSection section="intro" className="intro">
      <div className="intro__grid">
        <div className="intro__text">
          <h1 className="intro__lines" aria-label={final ? undefined : `${intro.line1} ${intro.line2}`}>
            <IntroLine line={1} full={intro.line1} shown={line1} caret={caretOnLine1} />
            <IntroLine
              line={2}
              full={intro.line2}
              shown={line2}
              caret={state.caret && !caretOnLine1}
              highlight={state.highlight}
            />
          </h1>
          <div className="intro__cta" data-intro-cta="" data-shown={ctaShown || undefined}>
            <MagneticButton
              pulse
              magnet={!state.buttonAway}
              disabled={!ctaShown}
              outer={{ 'data-intro-button': '', 'data-away': state.buttonAway ? '' : undefined }}
              onClick={(event) => void go('experience', { from: event.currentTarget })}
            >
              {intro.button}
            </MagneticButton>
            <p className="intro__caption">{intro.caption}</p>
          </div>
          <ul className="intro__legend" data-intro-legend="" data-shown={legendShown || undefined}>
            {intro.legend.map((item) => (
              <li key={item.agent} className="intro__legend-item">
                <LogoBadge agent={item.agent} size={24} />
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
          <p className="intro__skip-row">
            <button type="button" className="text-link" data-intro-skip="" onClick={skip}>
              {intro.skip}
            </button>
          </p>
        </div>
        <PortraitSlot section="intro" visual="intro-portrait" className="intro__portrait" />
      </div>
    </BuildSection>
  );
}
