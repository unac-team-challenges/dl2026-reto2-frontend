import { useEffect, useRef, useState } from "react";

/** Si el elemento está a la vista (al menos una quinta parte). Sin IntersectionObserver se da por visible. */
export function useEnVista<T extends Element>() {
  const ref = useRef<T>(null);
  const [enVista, setEnVista] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setEnVista(true); return; }
    const o = new IntersectionObserver(([e]) => setEnVista(e.isIntersecting), { threshold: 0.2 });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return [ref, enVista] as const;
}
