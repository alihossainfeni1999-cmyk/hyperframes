/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import fs from "node:fs";
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// In the cloud container Remotion cannot download its own Chrome Headless
// Shell (remotion.media is blocked), so use the preinstalled one when present.
// On a normal machine this path does not exist and Remotion downloads its own.
const preinstalledShell =
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (fs.existsSync(preinstalledShell)) {
  Config.setBrowserExecutable(preinstalledShell);
}
