import React, { useLayoutEffect, useRef, useState } from 'react';
import { counter } from './counter.js';

export default function ResultValue({ value, animate }) {
  const target = String(value);
  const shown = useRef(target);
  const [intermediate, setIntermediate] = useState(null);

  useLayoutEffect(() => {
    const count = animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      && counter(shown.current, target);
    if (!count) {
      shown.current = target;
      setIntermediate(null);
      return;
    }
    const start = performance.now();
    let frame;
    function tick(now) {
      const progress = (now - start) / 650;
      shown.current = count(progress);
      setIntermediate(progress < 1 ? shown.current : null);
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    tick(start);
    return () => cancelAnimationFrame(frame);
  }, [target, animate]);

  if (intermediate === null) return target;
  return <>
    <span className="counter-target">{target}</span>
    <span aria-hidden="true">{intermediate}</span>
  </>;
}
