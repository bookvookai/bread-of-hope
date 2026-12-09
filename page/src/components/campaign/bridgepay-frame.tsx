"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The BridgePay widget iframe, resized to fit its card. BridgePay's card
 * posts `{ type: "bridgepay:embed:height", height }`; we accept it only from
 * the widget's own origin and only from this iframe, instead of loading
 * BridgePay's embed.js (no third-party script on our pages).
 */
export function BridgepayFrame({
  src,
  origin,
  title,
}: {
  src: string;
  origin: string;
  title: string;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(360);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== origin || e.source !== frame.current?.contentWindow)
        return;
      const data = e.data as { type?: unknown; height?: unknown } | null;
      if (data?.type !== "bridgepay:embed:height") return;
      const h = Number(data.height);
      if (Number.isFinite(h))
        setHeight(Math.min(900, Math.max(160, Math.ceil(h))));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [origin]);

  return (
    <iframe
      ref={frame}
      src={src}
      title={title}
      width="100%"
      height={height}
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      className="block w-full max-w-[480px] border-0 transition-[height] duration-300"
    />
  );
}
