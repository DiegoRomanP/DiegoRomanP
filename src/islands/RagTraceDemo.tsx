import { type CSSProperties, useId, useRef, useState } from "react";
import { clampStep, ragFragments, ragQuestions, ragStages, ragThreshold } from "../lib/demo-steps";
import "../styles/demos.css";

const DOCUMENT = "contrato-de-ejemplo.pdf";
const PAGES = [...new Set(ragFragments.map(({ page }) => page))];
const LAST = ragStages.length - 1;

type Question = (typeof ragQuestions)[number];

function Fragment({ position, question }: { position: number; question: Question }) {
  const { index, text } = ragFragments[position];
  const score = question.scores[position];
  const passes = score >= ragThreshold;
  const cited = question.cited === position;
  const [before, after] = cited ? text.split(question.quote) : [text];
  return (
    <li className="rag-fragment" data-passes={passes} data-cited={cited}>
      <div>
        <p className="rag-fragment-id">Fragmento {index}</p>
        <p>
          {before}
          {cited && <mark>{question.quote}</mark>}
          {after}
        </p>
      </div>
      <div className="rag-score">
        <p>
          <strong>{score.toFixed(2)}</strong> {cited ? "Pasa y se cita" : passes ? "Pasa" : "Descartado"}
        </p>
        <span className="rag-track" aria-hidden="true">
          <span style={{ "--score": score } as CSSProperties} />
        </span>
      </div>
    </li>
  );
}

function Outcome({ question, active }: { question: Question; active: boolean }) {
  const passed = question.scores.filter((score) => score >= ragThreshold).length;
  const source = question.cited === null ? null : ragFragments[question.cited];
  return (
    <div className="rag-outcome" data-active={active}>
      <p className="rag-asked">{question.text}</p>
      <p className="rag-model">
        <strong>{source ? "Modelo consultado" : "Modelo no consultado"}</strong>
        {source
          ? ` con ${passed} fragmentos`
          : `: la mejor puntuación, ${Math.max(...question.scores).toFixed(2)}, no alcanza ${ragThreshold}`}
      </p>
      <p className="rag-answer">{question.answer}</p>
      {source && (
        <dl className="rag-source">
          <div>
            <dt>Documento</dt>
            <dd>{DOCUMENT}</dd>
          </div>
          <div>
            <dt>Página</dt>
            <dd>{source.page}</dd>
          </div>
          <div>
            <dt>Fragmento</dt>
            <dd>{source.index}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}

export default function RagTraceDemo() {
  const id = useId();
  const [step, setStep] = useState(LAST);
  const [selected, setSelected] = useState(0);
  const evidence = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const question = ragQuestions[selected];
  const stage = ragStages[step];

  const goTo = (next: number) => {
    const target = clampStep(next, ragStages.length);
    setStep(target);
    (target === LAST ? result : evidence).current?.scrollIntoView({ block: "nearest" });
  };

  return (
    <section className="demo" data-area="rag" data-stage={stage.id} aria-labelledby={`${id}-title`}>
      <div className="demo-layout rag-layout">
        <header className="demo-header">
          <p className="demo-tag">Simulación con datos de ejemplo</p>
          <h3 id={`${id}-title`}>De un PDF a una respuesta con cita</h3>
          <p>El documento y las puntuaciones son inventados. El recorrido es el que sigue LexiTrace.</p>
        </header>

        <fieldset className="rag-questions">
          <legend>Elige una pregunta</legend>
          {ragQuestions.map(({ text, cited }, position) => (
            <label key={text}>
              <input
                type="radio"
                name={`${id}-question`}
                checked={selected === position}
                onChange={() => setSelected(position)}
              />
              <span>
                {text}
                <small>{cited === null ? "Sin evidencia en el documento" : "Con evidencia en el documento"}</small>
              </span>
            </label>
          ))}
        </fieldset>

        <div className="rag-evidence" ref={evidence}>
          <div className="rag-evidence-head">
            <p>{DOCUMENT}</p>
            <p className="rag-threshold">Umbral {ragThreshold}</p>
          </div>
          {PAGES.map((page) => (
            <div className="rag-page" key={page}>
              <p>Página {page}</p>
              <ul>
                {ragFragments.map(
                  (fragment, position) =>
                    fragment.page === page && <Fragment key={position} position={position} question={question} />,
                )}
              </ul>
            </div>
          ))}
        </div>

        <div className="rag-result" ref={result}>
          <p className="rag-pending">La respuesta aparece al final del recorrido.</p>
          {ragQuestions.map((item, position) => (
            <Outcome key={item.text} question={item} active={selected === position} />
          ))}
        </div>

        <ol className="demo-steps">
          {ragStages.map(({ id: key, title, text }, position) => (
            <li key={key} data-reached={position <= step} aria-current={position === step ? "step" : undefined}>
              <strong>{title}</strong>
              <p>{text}</p>
            </li>
          ))}
        </ol>

        <div className="demo-controls rag-controls">
          <p role="status">
            Etapa {step + 1} de {ragStages.length}: {stage.title}
            <span className="demo-sr"> {step === LAST ? question.answer : stage.text}</span>
          </p>
          <button className="button" type="button" aria-disabled={step === 0} onClick={() => goTo(step - 1)}>
            Anterior
          </button>
          <button className="button button-primary" type="button" onClick={() => goTo(step === LAST ? 0 : step + 1)}>
            {step === LAST ? "Ver desde el inicio" : "Siguiente"}
          </button>
        </div>
      </div>
    </section>
  );
}
