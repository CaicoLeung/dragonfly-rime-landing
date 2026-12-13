import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
	site: process.env.SITE_URL || "https://caicoleung.github.io",
	base: process.env.BASE_PATH || "/",
	output: "static",
	trailingSlash: "always",
	vite: { plugins: [tailwindcss()] },
});
