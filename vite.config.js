import { defineConfig } from "vite";
import quines from "./plugin/quines.js";

export default defineConfig({ base: "/quines/", plugins: [quines()] });
