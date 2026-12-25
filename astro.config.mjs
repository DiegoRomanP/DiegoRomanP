import react from "@astrojs/react";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://diegoromanp.github.io",
  base: "/DiegoRomanP/",
  output: "static",
  integrations: [react()],
  build: {
    assets: "_astro",
  },
});
