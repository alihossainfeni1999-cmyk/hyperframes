import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// Three.js needs WebGL in headless Chrome. "angle" works on most machines;
// switch to "swangle" (software) if renders come out black on a server without a GPU.
Config.setChromiumOpenGlRenderer("angle");
