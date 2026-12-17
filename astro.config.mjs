import tailwindcss from "@tailwindcss/vite";
import { defineConfig, sharpImageService } from "astro/config";

export default defineConfig({
	site: process.env.SITE_URL || "https://caicoleung.github.io",
	base: process.env.BASE_PATH || "/",
	output: "static",
	trailingSlash: "always",
	image: {
		service: sharpImageService({
			avif: { effort: 4 },
			webp: { effort: 6, alphaQuality: 100 },
		}),
	},
	vite: { plugins: [tailwindcss()] },
});
