import { useEffect, useRef, useState } from "react";
import "./SebriumHero.css";

export default function SebriumHero() {
  const player = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  function replay() {
    const video = player.current;
    if (!video) return;
    if (!video.src) {
      const alpha = video.canPlayType('video/webm; codecs="vp9"') && !/Apple/.test(navigator.vendor);
      video.className = alpha ? "si-alpha" : "";
      video.src = alpha ? "/Sebrium-Transparent.webm" : "/Sebrium.mp4";
    }
    video.currentTime = 0;
    video.play().catch(() => setPlaying(false));
  }

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) replay();
  }, []);

  return (
    <header className="si-hero">
      <h1 className="si-mark">
        <img alt="Sebrium Industries" src="/Sebrium-Still.webp" style={{ opacity: playing ? 0 : 1 }} />
        <video aria-hidden="true" ref={player} muted playsInline preload="none"
          style={{ opacity: playing ? 1 : 0 }} onPlaying={() => setPlaying(true)}
          onEnded={() => setPlaying(false)} onError={({ currentTarget: v }) => {
            setPlaying(false);
            if (v.className === "si-alpha") {
              v.className = "";
              v.src = "/Sebrium.mp4";
              v.play().catch(() => setPlaying(false));
            }
          }} />
      </h1>
      <p>We build software for schools and businesses, from student scheduling tools to online ordering systems.</p>
      <div className="si-actions"><a href="#projects">Explore projects ↗</a><a href="#contact">Get in touch ↗</a></div>
      <button type="button" className="si-replay" onClick={replay}>↻ Replay animation</button>
    </header>
  );
}
