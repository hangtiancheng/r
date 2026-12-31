import "@/index.css";

import { createRoot } from "react-dom/client";

import App from "@/app";

const app = document.getElementById("app");
if (!app) {
  throw new Error("Missing #app container.");
}

createRoot(app).render(<App />);
