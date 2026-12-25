import { type CSSProperties, useEffect, useId, useState } from "react";
import { clampStep } from "../lib/demo-steps";
import "../styles/demos.css";

type Frame = { src: string; alt: string };

const FRAME_MS = 900;
const PHASES = [
  { title: "Ruido puro", text: "El punto de partida son píxeles al azar. Todavía no hay ningún rostro." },
  { title: "Ruido que se retira", text: "El modelo estima qué parte es ruido y quita un poco. Lo repite muchas veces." },
  { title: "Rostro generado", text: "Queda una imagen nueva de 64×64, creada a partir de ese ruido." },
];

export default function DiffusionDemo({ frames }: { frames: Frame[] }) {
  const id = useId();
  const last = frames.length - 1;
  const [step, setStep] = useState(last);
  const [playing, setPlaying] = useState(false);
  const phase = step === 0 ? 0 : step === last ? 2 : 1;

  useEffect(() => {
    if (!playing) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const stopIfReduced = () => {
      if (!media.matches) return;
      setPlaying(false);
      setStep(last);
    };
    stopIfReduced();
    media.addEventListener("change", stopIfReduced);
    const timer = setTimeout(() => {
      const next = clampStep(step + 1, last + 1);
      setStep(next);
      setPlaying(next < last);
    }, FRAME_MS);
    return () => {
      clearTimeout(timer);
      media.removeEventListener("change", stopIfReduced);
    };
  }, [playing, step, last]);

  const toggle = () => {
    if (!playing && step === last) setStep(0);
    setPlaying(!playing);
  };

  return (
    <section
      className="demo"
      data-area="dl"
      aria-labelledby={`${id}-title`}
      style={{ "--frames": frames.length } as CSSProperties}
    >
      <div className="demo-layout diffusion-layout">
        <header className="demo-header">
          <p className="demo-tag">Imágenes reales del modelo</p>
          <h3 id={`${id}-title`}>Del ruido a un rostro</h3>
          <p>
            Son {frames.length} momentos elegidos de una misma generación, no separados por intervalos iguales. Se
            amplían sin suavizar para ver los píxeles.
          </p>
        </header>

        <div className="diffusion-stage">
          {frames.map(({ src, alt }, position) => (
            <img key={src} data-active={position === step} src={src} alt={alt} width={64} height={64} />
          ))}
        </div>

        <div className="diffusion-scrubber">
          <div className="diffusion-strip" aria-hidden="true">
            {frames.map(({ src }, position) => (
              <img key={src} data-current={position === step} src={src} alt="" width={64} height={64} />
            ))}
          </div>
          <div className="demo-controls">
            <label htmlFor={`${id}-range`}>Avance de la generación</label>
            <input
              id={`${id}-range`}
              type="range"
              min={0}
              max={last}
              step={1}
              value={step}
              aria-valuetext={`Momento ${step + 1} de ${frames.length}: ${PHASES[phase].title}`}
              onChange={(event) => {
                setPlaying(false);
                setStep(clampStep(event.currentTarget.valueAsNumber, frames.length));
              }}
            />
            <div className="diffusion-playback">
              <button className="button button-primary" type="button" onClick={toggle}>
                {playing ? "Pausar" : "Reproducir"}
              </button>
              <p aria-hidden="true">
                Momento {step + 1} de {frames.length}
              </p>
            </div>
          </div>
        </div>

        <ol className="demo-steps">
          {PHASES.map(({ title, text }, position) => (
            <li key={title} data-reached={position <= phase} aria-current={position === phase ? "step" : undefined}>
              <strong>{title}</strong>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
