# Pulso | Seguimiento de entrenamientos

Wilangely Díaz · Desarrollo Frontend II · PFY2202 · Semana 8 · Forma B

## Ejecutar en local

Con Node.js 22.12 o superior y npm, abre una terminal en la carpeta que contiene package.json. Se requiere internet para instalar las dependencias y el navegador de Cypress.

```sh
npm ci
npm run dev
```

Abre http://127.0.0.1:5173 en un navegador con service workers habilitados. Usa Ctrl+C para detener Vite antes de ejecutar las pruebas E2E.

## Recorrido

1. Filtra el catálogo por Cardio, Fuerza o Movilidad. Cada tarjeta muestra título, categoría y minutos.
2. Abre una rutina para consultar ejercicios, repeticiones y calorías estimadas. Pulsa **Agregar a mi plan**.
3. Abre **Mi plan**, elige la rutina y pulsa **Completar entrenamiento**. El encabezado muestra el avance.
4. Recarga la página para comprobar la persistencia. Puedes volver a marcar la rutina como pendiente o quitarla del plan.

El plan se guarda en localStorage del navegador actual. Cada rutina tiene un único estado y puede completarse de nuevo al volver a marcarla como pendiente. Los datos de entrenamiento son simulados.

## Servicios

MSW utiliza los mismos manejadores de src/api.js en el navegador y en Jest. GET /api/routines devuelve el catálogo. POST /graphql recibe la consulta Routine con la variable id y devuelve ejercicios y calorías. No hace falta un servidor externo. La interfaz muestra la carga y ofrece reintentos si falla una consulta.

## Control de calidad

| Comando | Qué verifica |
| --- | --- |
| npm test | Jest y React Testing Library en jsdom con MSW. Genera coverage/lcov-report/index.html. |
| npm run lint | ESLint revisa JSX, variables, claves de listas y reglas recomendadas en la aplicación y las pruebas. |
| npm run build | Vite genera la aplicación de producción en dist. |
| npm run e2e | Inicia Vite en el puerto 5183, ejecuta Cypress en Electron y detiene el servidor. |

Las cuatro pruebas de tests/App.test.jsx cubren filtros y detalle, persistencia y cambios del plan, recuperación de un error REST y reintento tras un error GraphQL. El umbral global es 90 % en sentencias, funciones y líneas. La medición incluye App.jsx y api.js. Se excluye main.jsx, que inicia el service worker y monta React en el navegador.

Los cinco casos de cypress/e2e/plan.cy.js verifican filtrado, navegación móvil, persistencia, finalización y eliminación. Para repetirlos en Chrome con Vite ya iniciado, ejecuta `npx cypress run --browser chrome` en otra terminal.

## Evidencias

Capturas de página completa en Google Chrome 158.0.8127.109. Se comprobó también la persistencia al recargar y el cambio del contador al completar una rutina. El ancho móvil se simuló en escritorio.

| Vista | 1366 × 900 | 390 × 844 |
| --- | --- | --- |
| Catálogo | [Escritorio](evidencias/chrome-1366-catalogo.png) | [Móvil](evidencias/chrome-390-catalogo.png) |
| Detalle | [Escritorio](evidencias/chrome-1366-detalle.png) | [Móvil](evidencias/chrome-390-detalle.png) |


El [informe de Jest](evidencias/jest.txt) registra la cobertura. El flujo Calidad de GitHub Actions ejecuta los controles en Linux al subir el proyecto y conserva los resultados como artefacto. Al finalizar, npm run e2e guarda los resultados en evidencias/cypress.txt y las capturas en evidencias/plan.cy.js/.


### Resultado de Cypress en Electron 138

[Informe de ejecución](evidencias/cypress.txt) · 5 de 5 pruebas aprobadas en 12,543 segundos.

| Prueba | Capturas |
| --- | --- |
| Filtro en escritorio | [Catálogo](evidencias/plan.cy.js/electron-catalogo.png) y [fuerza](evidencias/plan.cy.js/electron-filtro-fuerza.png) |
| Consulta móvil | [Catálogo](evidencias/plan.cy.js/electron-catalogo-movil.png) y [detalle](evidencias/plan.cy.js/electron-detalle-movil.png) |
| Recarga | [Plan conservado](evidencias/plan.cy.js/electron-persistencia.png) |
| Avance | [Detalle](evidencias/plan.cy.js/electron-detalle.png) y [rutina completada](evidencias/plan.cy.js/electron-completado.png) |
| Eliminación | [Plan vacío](evidencias/plan.cy.js/electron-plan-vacio.png) |
