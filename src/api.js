import { http, graphql, HttpResponse } from "msw";

const routines = [
  [
    "Cardio sin saltos",
    20,
    "Cardio",
    145,
    [
      "Marcha activa · 40 pasos",
      "Rodillas arriba · 20 repeticiones",
      "Paso lateral · 16 repeticiones",
    ],
  ],
  [
    "Fuerza de piernas",
    30,
    "Fuerza",
    210,
    [
      "Sentadillas · 12 repeticiones",
      "Zancadas · 8 por lado",
      "Puente de glúteos · 15 repeticiones",
    ],
  ],
  [
    "Movilidad suave",
    15,
    "Movilidad",
    65,
    [
      "Círculos de hombros · 10 repeticiones",
      "Gato y vaca · 8 repeticiones",
      "Rotaciones de tronco · 6 por lado",
    ],
  ],
  [
    "Circuito dinámico",
    25,
    "Cardio",
    185,
    [
      "Saltos de tijera · 20 repeticiones",
      "Escaladores · 12 por lado",
      "Talones atrás · 30 pasos",
    ],
  ],
  [
    "Tren superior",
    25,
    "Fuerza",
    160,
    [
      "Flexiones en pared · 12 repeticiones",
      "Remo con banda · 10 repeticiones",
      "Elevaciones laterales · 8 repeticiones",
    ],
  ],
  [
    "Pausa activa",
    10,
    "Movilidad",
    40,
    [
      "Rotaciones de muñecas · 10 por lado",
      "Elevaciones de talones · 12 repeticiones",
      "Inclinaciones laterales · 6 por lado",
    ],
  ],
];
export const handlers = [
  http.get("*/api/routines", () =>
    HttpResponse.json(
      routines.map(([title, minutes, category], id) => ({
        id,
        title,
        minutes,
        category,
      })),
    ),
  ),
  graphql.query("Routine", ({ variables }) => {
    const [, , , calories, exercises] = routines[variables.id];
    return HttpResponse.json({ data: { routine: { calories, exercises } } });
  }),
];

export async function request(id) {
  const details = id !== null;
  const response = await fetch(
    new URL(details ? "/graphql" : "/api/routines", location.origin),
    details
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query:
              "query Routine($id: Int!) { routine(id: $id) { calories exercises } }",
            variables: { id },
          }),
        }
      : {},
  );
  if (!response.ok) throw new Error();
  const body = await response.json();
  if (body.errors) throw new Error();
  return details ? body.data.routine : body;
}
