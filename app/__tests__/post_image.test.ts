import { describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PostImage } from "../components/post/prose";

describe("PostImage", () => {
	test("keeps the full-size fallback behind AVIF sources", () => {
		const html = renderToStaticMarkup(
			createElement(PostImage, {
				src: "/posts/example.webp",
				avifSrcSet:
					"/posts/example-640.avif 640w, /posts/example-960.avif 960w",
				alt: "A screenshot",
				width: 1600,
				height: 900,
			}),
		);

		expect(html).toContain("<picture>");
		expect(html).toContain('type="image/avif"');
		expect(html).toContain('href="/posts/example.webp"');
		expect(html).toContain('src="/posts/example.webp"');
		expect(html).toContain('alt="A screenshot"');
		expect(html).toContain('width="1600"');
		expect(html).toContain('height="900"');
	});
});
