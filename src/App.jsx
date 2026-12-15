import React, { useEffect, useState } from "react";
import { request } from "./api";

function useRoutine(id) {
  const [value, setValue] = useState(null);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    setValue(null);
    request(id)
      .then((result) => {
        if (active) setValue(result);
      })
      .catch(() => {
        if (active) setValue(false);
      });
    return () => {
      active = false;
    };
  }, [id, attempt]);
  return [
    value,
    value === false ? (
      <p role="alert">
        No se pudo cargar.{" "}
        <button onClick={() => retry(attempt + 1)}>Reintentar</button>
      </p>
    ) : (
      <p role="status">Cargando…</p>
    ),
  ];
}

function Detail({ item, close, state, update }) {
  const [data, message] = useRoutine(item.id);
  return (
    <article>
      <button className="back" onClick={close}>
        ← Volver al catálogo
      </button>
      <h1>{item.title}</h1>
      {data ? (
        <>
          <strong>
            {item.category} · {item.minutes} min · {data.calories} kcal
            estimadas
          </strong>
          <h2>Ejercicios por ronda</h2>
          <ol>
            {data.exercises.map((ex) => (
              <li key={ex}>{ex}</li>
            ))}
          </ol>
          <button
            className="primary"
            onClick={() => update(state === 1 ? 2 : 1)}
          >
            {state === 2
              ? "Marcar como pendiente"
              : state
                ? "Completar entrenamiento"
                : "Agregar a mi plan"}
          </button>
          {state && (
            <button onClick={() => update(null)}>Quitar del plan</button>
          )}
        </>
      ) : (
        message
      )}
    </article>
  );
}

export default function App() {
  const [items, message] = useRoutine(null);
  const [current, select] = useState(null);
  const [filter, setFilter] = useState("Todos");
  const [plan, setPlan] = useState(() =>
    JSON.parse(localStorage.getItem("pulso") || "{}"),
  );
  const states = Object.values(plan).filter(Boolean);
  const done = states.filter((s) => s === 2).length;
  const visible =
    items &&
    items.filter(
      (i) =>
        filter === "Todos" ||
        filter === i.category ||
        (filter === "Mi plan" && plan[i.id]),
    );
  function save(state) {
    const next = { ...plan, [current.id]: state };
    localStorage.setItem("pulso", JSON.stringify(next));
    setPlan(next);
    select(null);
  }
  return (
    <main>
      <header>
        <b>ϟ Pulso</b>
        <span>
          {done} de {states.length} completados
        </span>
      </header>
      {current ? (
        <Detail
          item={current}
          close={() => select(null)}
          state={plan[current.id]}
          update={save}
        />
      ) : (
        <>
          <h1>Entrenamientos</h1>
          <p>Elige una rutina y arma tu plan a tu ritmo.</p>
          <nav>
            {["Todos", "Cardio", "Fuerza", "Movilidad", "Mi plan"].map(
              (name) => (
                <button
                  key={name}
                  aria-pressed={filter === name}
                  onClick={() => setFilter(name)}
                >
                  {name}
                </button>
              ),
            )}
          </nav>
          {visible ? (
            <section>
              {!visible.length && <p>Aún no hay entrenamientos aquí.</p>}
              {visible.map((i) => (
                <button key={i.id} className="card" onClick={() => select(i)}>
                  <div className={i.category}>
                    <svg viewBox="0 0 300 110" aria-hidden="true">
                      {Array.from({ length: 15 }, (_, n) => (
                        <path
                          key={n}
                          d={
                            [
                              "M-10 90 Q80 -70 150 40 T320 10",
                              "M-10 110 L110 10 L180 70 L320 -30",
                              "M-10 0 C90 180 170 -100 320 65",
                            ][i.id % 3]
                          }
                          transform={"translate(0 " + (n * 5 - 20) + ")"}
                        />
                      ))}
                    </svg>
                  </div>
                  <small>
                    {i.category} · {i.minutes} min
                  </small>
                  <strong>{i.title} ↗</strong>
                  <span>
                    {
                      ["Ver detalle", "En mi plan", "✓ Completado"][
                        plan[i.id] || 0
                      ]
                    }
                  </span>
                </button>
              ))}
            </section>
          ) : (
            message
          )}
        </>
      )}
    </main>
  );
}
