import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

const shell = document.getElementById("portfolio-root");
const mount = document.getElementById("portfolio-app");

if (!shell || !mount) {
  throw new Error("Portfolio app mount point is missing.");
}

let portfolio;
try {
  portfolio = JSON.parse(shell.dataset.portfolio);
} catch (error) {
  console.error("Could not read portfolio data.", error);
  document.documentElement.classList.remove("js");
}

if (portfolio) {
  const markReady = () => {
    document.documentElement.classList.add("js", "app-ready");
    shell.classList.add("app-ready");
    const fallback = document.getElementById("portfolio-fallback");
    if (fallback) fallback.hidden = true;
  };
  createRoot(mount).render(<App data={portfolio} onReady={markReady} />);
}
