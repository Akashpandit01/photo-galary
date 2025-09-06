import { useEffect, useRef } from "react";

export default function useInfiniteScroll(callback, enabled = true) {
  const ref = useRef(null);
  useEffect(() => {
    if (!enabled) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) callback();
      });
    }, { rootMargin: "200px" });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [callback, enabled]);
  return ref;
}
