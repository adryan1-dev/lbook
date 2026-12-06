import React from "react";
import ReactDOM from "react-dom/client";
import { LazyMotion, MotionConfig } from "motion/react";
import App from "./App";
import { AuthProvider } from "./lib/auth";
import "./index.css";

const loadMotionFeatures = () =>
  import("./lib/motionFeatures.js").then((module) => module.default);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <App />
        </AuthProvider>
      </MotionConfig>
    </LazyMotion>
  </React.StrictMode>,
);
