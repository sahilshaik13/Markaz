import React from "react";
import ReactDOM from "react-dom/client";
import { SWRConfig } from "swr";
import "@/index.css";
import "@/styles/mobile.css";
import "@/styles/desktop.css";
import App from "@/App";

const swrConfig = {
  revalidateOnFocus: false,
  revalidateOnReconnect: true,
  dedupingInterval: 5_000,
  errorRetryCount: 2,
  shouldRetryOnError: (err) => !String(err?.message || "").includes("session has ended"),
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <SWRConfig value={swrConfig}>
      <App />
    </SWRConfig>
  </React.StrictMode>,
);
