'use client';

/**
 * Implements the tour API (lib/tour.ts). Transitions switch sections instantly until the
 * animated engine (./engine) has loaded, and always under reduced motion and after "Skip the
 * tour" (brief 6.5). The engine loads in its own chunk after the dialog choice, and not at all
 * under reduced motion (decision D2); once it runs, go, skip and replay hand the animated part
 * to it, each with a new run id, so a newer call replaces an older one (brief 6.5).
 *
 * While the engine loads, AgentLayer says 'waiting' and styles/tour-engine.css hides the intro's
 * lines, button, legend and portrait, so the intro does not show in full and then vanish when
 * typing starts. If the engine chunk fails, or has not arrived after ENGINE_WAIT_MS, the status
 * turns 'off' and nothing is hidden. Owned by the Tour engine part.
 */
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useToast } from '@/components/ui/Toast';
import { site } from '@/content/site';
import { buildStore } from '@/lib/build-state';
import { GATE_ATTRIBUTE } from '@/lib/gate';
import { usePrefersReducedMotion } from '@/lib/motion';
import { ROUTES } from '@/lib/routes';
import type { SectionId } from '@/lib/sections';
import { readView } from '@/lib/storage';
import { TourContext, type Gate, type GoOptions, type TourApi } from '@/lib/tour';
import type { Engine, EngineHost } from './engine';
import { layerStore } from './status';

/** How long the intro stays hidden while the engine chunk loads, at most. */
const ENGINE_WAIT_MS = 4000;

/**
 * The test-only driver build (decision D28) runs without the engine, so a driver spec is the
 * only writer of the build state there and the engine cannot overwrite what the spec set. In a
 * normal build the flag is '0' and this is always true.
 */
const ENGINE_ALLOWED = process.env.NEXT_PUBLIC_E2E_DRIVER !== '1';

const noSubscription = () => () => {};
/** The saved choice is unknown on the server and during hydration. */
const notReadYet = () => undefined;

function nextPaint(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
}

/** Scrolls to the landing, or to the top when there is none. */
function scrollToLanding(landing: string | undefined): void {
  const target = landing ? document.getElementById(landing) : null;
  if (target) target.scrollIntoView({ block: 'start' });
  else window.scrollTo({ top: 0 });
}

function focusSection(section: SectionId): void {
  document.getElementById(section)?.focus({ preventScroll: true });
}

export function TourProvider({ children }: { readonly children: ReactNode }) {
  const router = useRouter();
  const toast = useToast();
  const reduced = usePrefersReducedMotion();
  const saved = useSyncExternalStore(noSubscription, readView, notReadYet);
  const [chosen, setChosen] = useState(false);
  const [current, setCurrent] = useState<SectionId>('intro');
  const [seen, setSeen] = useState<readonly SectionId[]>([]);
  const [tourOn, setTourOn] = useState(true);

  /** The run id: every go, skip and replay takes a new one; older sequences stop. */
  const run = useRef(0);
  const currentRef = useRef<SectionId>('intro');
  const tourOnRef = useRef(true);
  const reducedRef = useRef(false);
  const engineRef = useRef<Engine | null>(null);
  /** The intro plays once the engine is ready, on arrival and after "Hold to replay". */
  const introPending = useRef(true);

  const gate: Gate =
    saved === undefined || (saved === 'resume' && !chosen) ? 'checking' : chosen || saved === 'tour' ? 'tour' : 'ask';
  const animate = tourOn && !reduced;

  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  // A saved "resume" goes to /resume (the boot script in app/layout.tsx does this before paint
  // on a full load; this covers client-side navigation to "/").
  useEffect(() => {
    if (saved === 'resume' && !chosen) router.replace(ROUTES.resume);
  }, [saved, chosen, router]);

  useEffect(() => {
    if (gate === 'checking') return;
    const root = document.documentElement;
    root.setAttribute(GATE_ATTRIBUTE, gate);
    return () => root.removeAttribute(GATE_ATTRIBUTE);
  }, [gate]);

  // The layer's state outlives the page in the module; leaving "/" puts it back.
  useEffect(() => () => layerStore.reset(), []);

  const markSeen = useCallback((section: SectionId) => {
    if (section !== 'intro') setSeen((previous) => (previous.includes(section) ? previous : [...previous, section]));
  }, []);

  /** The engine's way to put a section on screen: top of the page, current, seen, focused. */
  const show = useCallback(
    async (section: SectionId) => {
      window.scrollTo({ top: 0 });
      currentRef.current = section;
      setCurrent(section);
      markSeen(section);
      await nextPaint();
      focusSection(section);
    },
    [markSeen],
  );

  const host = useMemo<EngineHost>(() => ({ run: () => run.current, current: () => currentRef.current, show }), [show]);

  // The animated engine loads after the dialog choice, and not at all under reduced motion.
  useEffect(() => {
    if (gate !== 'tour') return;
    if (!animate || !ENGINE_ALLOWED) {
      layerStore.set({ engine: 'off' });
      return;
    }
    layerStore.set({ engine: 'waiting' });
    let live = true;
    let engine: Engine | null = null;
    const giveUp = () => {
      introPending.current = false;
      layerStore.set({ engine: 'off' });
    };
    const timer = window.setTimeout(() => {
      if (live && !engine) giveUp();
    }, ENGINE_WAIT_MS);
    import('./engine')
      .then((module) => {
        if (!live) return;
        window.clearTimeout(timer);
        engine = module.startEngine(host);
        engineRef.current = engine;
        // The intro types itself out only while it is still hidden; an engine that arrives after
        // the wait gave up leaves the intro as it is and animates the next transition.
        if (introPending.current && currentRef.current === 'intro' && layerStore.get().engine === 'waiting') {
          introPending.current = false;
          void engine.intro(++run.current);
        } else {
          layerStore.set({ engine: 'ready' });
        }
      })
      .catch(() => {
        if (!live) return;
        window.clearTimeout(timer);
        giveUp();
      });
    return () => {
      live = false;
      window.clearTimeout(timer);
      // The engine ends its own runs; the run id stays, so an instant go started by skip()
      // still scrolls and moves focus.
      if (engine) {
        engine.stop();
        buildStore.completeAll();
      }
      engineRef.current = null;
    };
  }, [gate, animate, host]);

  const go = useCallback(
    async (to: SectionId, options?: GoOptions) => {
      const id = ++run.current;
      const engine = engineRef.current;
      // The section on screen only scrolls; a build still running in it is completed (decision D29).
      if (to === currentRef.current) {
        engine?.cancel();
        buildStore.completeAll();
        await nextPaint();
        if (id !== run.current) return false;
        scrollToLanding(options?.land);
        focusSection(to);
        return true;
      }
      if (engine && tourOnRef.current && !reducedRef.current) {
        introPending.current = false;
        return engine.go(to, options ?? {}, id);
      }
      engine?.cancel();
      buildStore.completeAll();
      currentRef.current = to;
      setCurrent(to);
      markSeen(to);
      await nextPaint();
      if (id !== run.current) return false;
      scrollToLanding(options?.land);
      focusSection(to);
      return true;
    },
    [markSeen],
  );

  const skip = useCallback(() => {
    tourOnRef.current = false;
    setTourOn(false);
    run.current += 1;
    engineRef.current?.cancel();
    buildStore.completeAll();
    layerStore.set({ engine: 'off' });
    toast.show(site.messages.tourOff);
    if (currentRef.current === 'intro') void go('experience');
  }, [go, toast]);

  const replay = useCallback(() => {
    const wasOn = tourOnRef.current;
    tourOnRef.current = true;
    setTourOn(true);
    setSeen([]);
    const id = ++run.current;
    const engine = engineRef.current;
    engine?.cancel();
    buildStore.completeAll();
    if (engine && !reducedRef.current) {
      introPending.current = false;
      void engine.replay(id);
      return;
    }
    // The engine is off or still loading: show the intro now; it plays once the engine is ready.
    introPending.current = true;
    if (!wasOn && !reducedRef.current && ENGINE_ALLOWED) layerStore.set({ engine: 'waiting' });
    currentRef.current = 'intro';
    setCurrent('intro');
    void nextPaint().then(() => {
      if (id !== run.current) return;
      window.scrollTo({ top: 0 });
      focusSection('intro');
    });
  }, []);

  const chooseTour = useCallback(() => setChosen(true), []);

  const api = useMemo<TourApi>(
    () => ({ gate, current, seen, tourOn, animate, go, skip, replay, chooseTour }),
    [gate, current, seen, tourOn, animate, go, skip, replay, chooseTour],
  );

  return <TourContext value={api}>{children}</TourContext>;
}
