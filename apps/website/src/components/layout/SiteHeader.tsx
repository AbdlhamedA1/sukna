import { Logo } from '../Logo';

import { AuthNav } from './AuthNav';
import { MobileNav } from './MobileNav';

/** Site-wide sticky header: logo + navigation, rendered from the root layout so
 * every page carries the same navigation. On phones the navigation collapses
 * into a drawer behind the hamburger; from `sm` up it stays inline as before. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-brand-border/60 bg-white/85 backdrop-blur-lg dark:bg-brand-surface/85">
      <div className="mx-auto flex h-14 w-full max-w-container items-center justify-between gap-2 px-3 sm:h-auto sm:gap-3 sm:px-8 sm:py-2.5">
        <MobileNav />
        <div className="hidden sm:block">
          <Logo />
        </div>
        <div className="hidden sm:block">
          <AuthNav />
        </div>
      </div>
    </header>
  );
}
