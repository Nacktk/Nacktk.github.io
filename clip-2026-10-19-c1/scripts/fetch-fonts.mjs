// Downloads the Bai Jamjuree 500/600 (thai + latin) files that @remotion/google-fonts points to,
// for renders on machines where the headless browser cannot reach fonts.gstatic.com.
import { getInfo } from "@remotion/google-fonts/BaiJamjuree";
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const info = getInfo();
fs.mkdirSync("public/fonts", { recursive: true });
for (const w of ["500", "600"]) {
  for (const sub of ["thai", "latin"]) {
    const url = info.fonts.normal[w][sub];
    execFileSync("curl", ["-sSfL", "-o", `public/fonts/BaiJamjuree-${w}-${sub}.woff2`, url]);
    console.log(w, sub, url);
  }
}
