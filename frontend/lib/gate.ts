import { ROUTES } from './routes';
import { VIEW_KEY } from './storage';

/**
 * Set on <html> before the first paint on "/": "ask" shows the welcome dialog, "tour" plays the
 * intro without it. The tour provider keeps it current after that.
 */
export const GATE_ATTRIBUTE = 'data-gate';

/**
 * Runs while the head is parsed (an inline script in app/layout.tsx), so a returning
 * visitor never sees the dialog flash (brief section 3). A saved "resume" goes straight to
 * /resume; a saved "tour" hides the dialog; anything else, or storage that throws, asks again.
 * Does nothing on other routes.
 */
export const GATE_BOOT_SCRIPT = `(function(){if(location.pathname!==${JSON.stringify(ROUTES.home)})return;var v=null;try{v=window.localStorage.getItem(${JSON.stringify(VIEW_KEY)})}catch(e){}if(v==="resume"){location.replace(${JSON.stringify(ROUTES.resume)});return}document.documentElement.setAttribute(${JSON.stringify(GATE_ATTRIBUTE)},v==="tour"?"tour":"ask")})();`;
