import { createRoot } from "react-dom/client";
import "./styles/fonts.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/animations.css";
import "./styles/leaflet-overrides.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(<App />);
