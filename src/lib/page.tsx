import type { ComponentType } from 'react';

/** A page whose code loads on its own. Once loaded it renders straight away,
    which is what the build (every page as HTML) and the first paint need. */
export function page(load: () => Promise<ComponentType>) {
  let Ready: ComponentType | null = null;
  let wait: Promise<void> | null = null;
  const preload = () => (wait ??= load().then(c => { Ready = c; }));
  function Page() {
    if (!Ready) throw preload(); // Suspense waits for it
    return <Ready />;
  }
  return Object.assign(Page, { preload });
}
