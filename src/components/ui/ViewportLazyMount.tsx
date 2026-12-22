"use client";

import React, { useEffect, useRef, useState } from "react";

interface ViewportLazyMountProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
  rootMargin?: string;
  className?: string;
}

/**
 * Delays downloading and mounting heavy client chunks (e.g. WebGL 3D canvases)
 * until the container scrolls close to the viewport.
 */
export default function ViewportLazyMount({
  children,
  fallback,
  rootMargin = "240px",
  className = "",
}: ViewportLazyMountProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || activated) return;
    if (typeof IntersectionObserver === "undefined") {
      const id = window.setTimeout(() => setActivated(true), 0);
      return () => window.clearTimeout(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setActivated(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [activated, rootMargin]);

  return (
    <div ref={ref} className={className}>
      {activated ? children : fallback}
    </div>
  );
}
