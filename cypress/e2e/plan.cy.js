const open = () => cy.contains("Cardio sin saltos").click();
const add = () => {
  open();
  cy.contains("Agregar a mi plan").click();
};
const capture = (name) =>
  cy.screenshot(Cypress.browser.name + "-" + name, { overwrite: true });
beforeEach(() => cy.visit("/"));
it("filtra el catálogo en escritorio", () => {
  cy.viewport(1366, 900);
  cy.get(".card").should("have.length", 6);
  capture("catalogo");
  cy.contains("nav button", "Fuerza").click();
  cy.get(".card").should("have.length", 2); capture("filtro-fuerza");
  cy.contains("Cardio sin saltos").should("not.exist");
});
it("consulta ejercicios y energía en móvil", () => {
  cy.viewport(390, 844);
  cy.get(".card").should("have.length", 6);
  capture("catalogo-movil");
  open();
  cy.contains("145 kcal").should("be.visible");
  cy.contains("Marcha activa").should("be.visible");
  capture("detalle-movil");
  cy.contains("Volver").click();
  cy.get(".card").should("have.length", 6);
});
it("conserva el plan al actualizar", () => {
  add();
  cy.contains("0 de 1 completados");
  cy.reload();
  cy.contains("Mi plan").click();
  cy.get(".card").should("have.length", 1);
  cy.contains("En mi plan"); capture("persistencia");
});
it("completa una rutina y actualiza el avance", () => {
  add();
  open();
  cy.contains("Completar entrenamiento").should("be.visible");
  capture("detalle");
  cy.contains("Completar entrenamiento").click();
  cy.contains("1 de 1 completados"); capture("completado");
});
it("quita una rutina del plan", () => {
  add();
  cy.contains("Mi plan").click();
  open();
  cy.contains("Quitar del plan").click();
  cy.contains("Aún no hay entrenamientos"); capture("plan-vacio");
});

