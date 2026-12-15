import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { PROJECTS } from "../lib/site";
import { detailFor } from "../routes/projects/project_data";

describe("project images", () => {
	test("every project with a hero image has a thumb and hero file on disk", () => {
		for (const project of PROJECTS) {
			const detail = detailFor(project);
			if (!detail.image) continue;
			const thumb = new URL(
				`../../public/images/projects/thumbs/${project.slug}.webp`,
				import.meta.url,
			);
			expect(existsSync(thumb), `${project.slug} thumb`).toBe(true);
			if (detail.image.startsWith("/images/")) {
				const hero = new URL(`../../public${detail.image}`, import.meta.url);
				expect(existsSync(hero), `${project.slug} hero`).toBe(true);
			}
		}
	});
});
