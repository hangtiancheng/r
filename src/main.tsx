import "@/index.css";

import { render } from "preact";
// import { createAntiCopy } from "@yukino.js/anti-copy";

import App from "@/app";

// const antiCopy = import.meta.env.PROD
//   ? createAntiCopy({
//       mode: "replace",
//       print: false,
//       devtools: true,
//       copy: false,
//     })
//   : null;
// antiCopy?.enable();

const app = document.getElementById("app");
if (!app) {
  throw new Error("Missing #app container.");
}

render(<App />, app);
