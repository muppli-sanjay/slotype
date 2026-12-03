import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { ProgressProvider } from "./context/ProgressProvider";
import "./styles/global.scss";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ProgressProvider>
      <App />
    </ProgressProvider>
  </StrictMode>,
);