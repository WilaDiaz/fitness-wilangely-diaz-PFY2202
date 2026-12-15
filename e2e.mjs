import { createServer } from "vite";
import cypress from "cypress";
import { mkdir, writeFile } from "node:fs/promises";

const server = await createServer({
  server: { host: "127.0.0.1", port: 5183, strictPort: false },
});
try {
  await server.listen();
  const baseUrl = server.resolvedUrls.local[0];
  const result = await cypress.run({ config: { baseUrl } });
  if (!result.runs?.length) throw new Error(result.message || "Cypress no inició las pruebas");
  const lines = [
    "Pulso | PFY2202 | Wilangely Díaz",
    "Cypress " + result.cypressVersion + " | " + result.browserName + " " + result.browserVersion,
    "Inicio UTC: " + result.startedTestsAt,
    "Duración: " + result.totalDuration + " ms",
    "",
    ...result.runs.flatMap(run => [run.spec.relative, ...run.tests.map(test =>
      "[" + test.state + "] " + test.title.join(" / ") + (test.displayError ? "\n" + test.displayError : "")
    )]),
    "",
    "Total: " + result.totalTests + " | Aprobadas: " + result.totalPassed + " | Fallidas: " + result.totalFailed +
      " | Pendientes: " + result.totalPending + " | Omitidas: " + result.totalSkipped
  ];
  await mkdir("evidencias", {recursive:true});
  await writeFile("evidencias/cypress.txt", lines.join("\n") + "\n");
  console.log(lines.join("\n"));
  if (result.totalPassed !== result.totalTests || result.totalTests < 5) process.exitCode = 1;
} finally {
  await server.close();
}
