import React from "react";
import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import { setupServer } from "msw/node";
import { http, graphql, HttpResponse } from "msw";
import { handlers } from "../src/api";
import App from "../src/App";

const server = setupServer(...handlers);
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  localStorage.clear();
});
afterAll(() => server.close());
const click = async (name) =>
  fireEvent.click(await screen.findByRole("button", { name }));

test("REST carga el catálogo y filtra por categoría", async () => {
  render(<App />);
  expect(screen.getByRole("status")).toBeVisible();
  await screen.findByText(/Cardio sin saltos/);
  await click("Fuerza");
  expect(screen.queryByText(/Cardio sin/)).toBeNull();
  expect(screen.getByText(/Fuerza de piernas/)).toBeVisible();
  await click(/Fuerza de piernas/);
  expect(await screen.findByText(/210 kcal/)).toBeVisible();
  expect(screen.getByText(/Sentadillas/)).toBeVisible();
  await click(/Volver/);
  expect(screen.getByText("Fuerza")).toHaveAttribute("aria-pressed", "true");
});

test("el plan persiste, se completa, se reabre y se elimina", async () => {
  const view = render(<App />);
  await click(/Cardio sin/);
  await click(/Agregar/);
  view.unmount();
  render(<App />);
  await click("Mi plan");
  await click(/Cardio sin/);
  await click(/Completar/);
  expect(screen.getByText("1 de 1 completados")).toBeVisible();
  await click(/Cardio sin/);
  await click(/pendiente/);
  expect(screen.getByText("0 de 1 completados")).toBeVisible();
  await click(/Cardio sin/);
  await click(/Quitar/);
  expect(screen.getByText(/Aún no/)).toBeVisible();
});

test("recupera el catálogo tras un error HTTP", async () => {
  server.use(
    http.get("*/api/routines", () => new HttpResponse(null, { status: 503 }), {
      once: true,
    }),
  );
  render(<App />);
  await click("Reintentar");
  expect(await screen.findByText(/Pausa activa/)).toBeVisible();
});

test("reintenta GraphQL sin perder la selección", async () => {
  server.use(
    graphql.query(
      "Routine",
      () => HttpResponse.json({ errors: [{ message: "Error" }] }),
      { once: true },
    ),
  );
  render(<App />);
  await click(/Movilidad suave/);
  await click("Reintentar");
  expect(await screen.findByText(/65 kcal/)).toBeVisible();
});
