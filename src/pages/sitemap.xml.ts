import type { APIRoute } from "astro";
import { sitePath } from "@/sitePath";

export const GET: APIRoute = ({ site }) => {
	const pages = ["/", "/privacy-policy/", "/terms-of-service/"];
	const urls = pages.map(
		(path) => `  <url><loc>${new URL(sitePath(path), site)}</loc></url>`,
	);
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
		{ headers: { "Content-Type": "application/xml; charset=utf-8" } },
	);
};
