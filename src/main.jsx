import React from "react";
import { createRoot } from "react-dom/client";
import { setupWorker } from "msw/browser";
import { handlers } from "./api";
import App from "./App";
import "./style.css";

setupWorker(...handlers)
  .start({ onUnhandledRequest: "bypass" })
  .then(() => {
    createRoot(document.getElementById("root")).render(<App />);
  })
  .catch(() => {
    document.getElementById("root").textContent =
      "No se pudo iniciar el servicio. Abre el sitio en localhost o con HTTPS.";
  });
