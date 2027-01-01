"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useRef } from "react";

export function Mascot({ pose, alt, ...image }: ImageProps & { pose: "dance" | "hop" | "nod" }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const character = ref.current;
    if (!character) return;
    character.style.setProperty("--beat", `${(4.8 + Math.random() * 3).toFixed(2)}s`);
    character.style.setProperty("--lean", Math.random() < .5 ? "-1" : "1");
    const observer = new IntersectionObserver(([entry]) => {
      character.toggleAttribute("data-onstage", entry.isIntersecting);
    });
    observer.observe(character);
    return () => observer.disconnect();
  }, []);
  return <Image {...image} alt={alt} ref={ref} data-mascot={pose} />;
}
