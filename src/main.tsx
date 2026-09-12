import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/app.css";
import "./styles/quotation.css";
import "./styles/quotation-tokens.css";
import "./styles/quotation-modern.css";
import "./styles/quotation-atpl.css";
import "./styles/print.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
