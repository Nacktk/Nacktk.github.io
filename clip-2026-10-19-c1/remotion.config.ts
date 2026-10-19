import { Config } from "@remotion/cli/config";
import fs from "node:fs";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// Use the preinstalled headless Chromium when present (cloud container); otherwise Remotion downloads its own.
const shell = "/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell";
if (fs.existsSync(shell)) Config.setBrowserExecutable(shell);
