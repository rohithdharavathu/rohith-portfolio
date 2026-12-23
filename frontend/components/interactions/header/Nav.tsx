'use client';

/**
 * The four section links (desktop, from 1000 px): Experience first and About last, in tour order
 * (serial position effect), four items in all (Hick's and Miller's laws). Interaction 4, tab pill
 * glide: a soft pill behind the current item slides and resizes to it with spring easing,
 * cubic-bezier(.3, 1.35, .5, 1) over 420 ms (styles/interactions.css). The pill is measured
 * again when the nav changes size, for example once the font loads or when the nav reappears at
 * 1000 px. On the intro no item is current and the pill fades out. Owned by the Interactions part.
 */
import { useLayoutEffect, useRef } from 'react';
import { site } from '@/content/site';
import { SECTIONS } from '@/lib/sections';
import { useTour } from '@/lib/tour';

export function Nav() {
  const { current, go } = useTour();
  const navRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const pill = pillRef.current;
    if (!nav || !pill) return;
    const place = () => {
      const link = nav.querySelector<HTMLElement>('[aria-current="page"]');
      if (!link) {
        pill.removeAttribute('data-shown');
        return;
      }
      const [from, to] = [nav.getBoundingClientRect(), link.getBoundingClientRect()];
      pill.style.left = `${to.left - from.left}px`;
      pill.style.width = `${to.width}px`;
      pill.setAttribute('data-shown', '');
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [current]);

  return (
    <nav ref={navRef} className="site-nav" aria-label={site.selfWritten.nav}>
      <span ref={pillRef} className="site-nav__pill" aria-hidden="true" data-nav-pill="" />
      {SECTIONS.filter((section) => section.navLabel).map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          className="site-nav__link"
          aria-current={current === section.id ? 'page' : undefined}
          onClick={(event) => {
            event.preventDefault();
            void go(section.id, { from: event.currentTarget });
          }}
        >
          {section.navLabel}
        </a>
      ))}
    </nav>
  );
}
