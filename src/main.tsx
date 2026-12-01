import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles.css";
import { App } from "./App";
import { pagesMode, publicAsset } from "./runtime";
import "./responsive.css";

const Router = pagesMode ? HashRouter : BrowserRouter;
if (pagesMode && "serviceWorker" in navigator) {
  const serviceWorker = navigator.serviceWorker;
  let controlled = Boolean(serviceWorker.controller);
  serviceWorker.addEventListener("controllerchange", () => {
    if (controlled) {
      window.location.reload();
    }
    controlled = true;
  });

  window.addEventListener("load", () => {
    void serviceWorker.register(publicAsset("sw.js")).then((registration) => {
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible" && navigator.onLine) {
          void registration.update().catch(console.error);
        }
      });
    }).catch(console.error);
  });
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <Router>
        <App />
      </Router>
    </Provider>
  </StrictMode>,
);
