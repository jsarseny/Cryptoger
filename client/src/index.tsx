import React from "react";
import ReactDOM from "react-dom/client";
import styles from "./styles/styles";

import App from "./App";

import "../public/site.webmanifest.json";
import "./styles/scss/common.scss";

styles.start();

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement)

root.render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);