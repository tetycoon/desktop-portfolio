import { useLayoutEffect, useState } from 'react';
import AcademyDesktop from './AcademyDesktop';

/** Width of the page's vertical scrollbar (0 on phones / overlay scrollbars). */
function useScrollbarWidth() {
  const [sbw, setSbw] = useState(0);
  useLayoutEffect(() => {
    const measure = () => setSbw(Math.max(0, window.innerWidth - document.documentElement.clientWidth));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  return sbw;
}

/**
 * Drop-in homepage section: a full-screen macOS desktop.
 * It breaks out of any parent container (max-width / padding) to span the whole
 * viewport width, and is exactly one screen tall — like the reference desktop.
 */
export default function AcademyDesktopSection({ LinkComponent }) {
  const sbw = useScrollbarWidth();
  return (
    <section
      aria-labelledby="academy-desktop-title"
      className="relative h-[100svh] min-h-[560px] overflow-hidden"
      style={{ width: `calc(100vw - ${sbw}px)`, marginLeft: `calc(50% - 50vw + ${sbw / 2}px)` }}
    >
      <h2 id="academy-desktop-title" className="sr-only">Explore the Academy desktop</h2>
      <p className="sr-only">Open the apps in the dock to browse courses, our photo gallery, Instagram and more.</p>
      <AcademyDesktop LinkComponent={LinkComponent} />
    </section>
  );
}
