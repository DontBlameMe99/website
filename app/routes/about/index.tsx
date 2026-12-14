import { useRef, type PointerEvent } from "react";
import { PageHeader } from "~/components/layout/page_header";
import { seo } from "~/lib/seo";
import { CONTACT, SITE, SOCIALS } from "~/lib/site";

export const meta = () =>
	seo({
		title: "About",
		description:
			"I am DontBlameMe, a self-taught developer passionate about technology, development, privacy, open-source software, Linux, and security.",
	});

const INLINE_LINK =
	"py-0.5 font-semibold text-text underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent";

const PERSON_LD = JSON.stringify({
	"@context": "https://schema.org",
	"@type": "Person",
	name: "DontBlameMe",
	url: SITE.url,
	email: `mailto:${CONTACT.email}`,
	sameAs: [
		...SOCIALS.filter((social) => social.href.startsWith("http")).map(
			(social) => social.href,
		),
		"https://github.com/DontBlameMe99",
		"https://codeberg.org/DontBlameMe",
	],
});

export default function AboutPage() {
	const age = new Date().getFullYear() - 2005;
	const flashRef = useRef<HTMLDivElement>(null);
	const moveFlashlight = (event: PointerEvent<HTMLDivElement>) => {
		const flash = flashRef.current;
		if (!flash) return;
		const rect = flash.getBoundingClientRect();
		flash.style.setProperty("--mx", `${event.clientX - rect.left}px`);
		flash.style.setProperty("--my", `${event.clientY - rect.top}px`);
	};
	return (
		<div>
			<script type="application/ld+json">{PERSON_LD}</script>
			<PageHeader index="04" label="About" title="About" />

			<div className="h-card mt-14 flex flex-col gap-10 sm:flex-row sm:gap-12">
				<a className="u-url" href={SITE.url} hidden>
					{SITE.url}
				</a>
				<div
					className="nb-panel nb-lift group w-44 shrink-0 self-start p-3 sm:w-52 sm:p-4 lg:w-60"
					onPointerMove={moveFlashlight}
				>
					<div
						ref={flashRef}
						className="relative overflow-hidden"
						style={{ borderRadius: "var(--well-radius)" }}
					>
						<div
							role="img"
							aria-label="Portrait of DontBlameMe"
							className="portrait aspect-[141/171] w-full"
						/>
						<div
							aria-hidden="true"
							className="portrait-flashlight absolute inset-0"
						/>
						<div
							aria-hidden="true"
							className="portrait-invert absolute inset-0"
						/>
					</div>
				</div>
				<div className="max-w-[58ch]">
					<p className="text-base leading-relaxed text-text">
						I am <span className="p-name">DontBlameMe</span>, a self-taught
						developer passionate about technology, development, privacy,
						open-source software, Linux, and security.
					</p>
					<p className="mt-5 text-[15px] leading-relaxed text-subtext0">
						This is my personal site and blog. I write about whatever sparks my
						interest.
					</p>
					<p className="mt-5 text-[15px] leading-relaxed text-subtext0">
						Here are some quick facts about me:
					</p>
					<ul className="mt-3 flex flex-col gap-3 text-[15px] leading-relaxed text-subtext0">
						<li className="flex gap-3">
							<span aria-hidden="true" className="shrink-0">
								🐧
							</span>
							<span>I use Linux, and this for quite some while</span>
						</li>
						<li className="flex gap-3">
							<span aria-hidden="true" className="shrink-0">
								👨‍💻
							</span>
							<span>
								I enjoy programming, specifically{" "}
								<a
									href="https://www.rust-lang.org"
									target="_blank"
									rel="noopener noreferrer"
									className={INLINE_LINK}
								>
									Rust
								</a>
							</span>
						</li>
						<li className="flex gap-3">
							<span aria-hidden="true" className="shrink-0">
								🎂
							</span>
							<span>I am currently {age} years old</span>
						</li>
						<li className="flex gap-3">
							<span aria-hidden="true" className="shrink-0">
								👨‍🏫
							</span>
							<span>I love technology, progress and new concepts</span>
						</li>
						<li className="flex gap-3">
							<span aria-hidden="true" className="shrink-0">
								🏳️‍🌈
							</span>
							<span>
								I believe in equality, kindness, and inclusivity. Everyone is
								welcome!
							</span>
						</li>
					</ul>
					<p className="mt-6 text-[15px] leading-relaxed text-subtext0">
						If you find any of this content interesting, or want to connect:
					</p>
					<p className="mt-3 text-[15px] leading-relaxed text-subtext0">
						Feel free to reach out on{" "}
						<a
							href={CONTACT.matrix}
							target="_blank"
							rel="noopener noreferrer me"
							className={INLINE_LINK}
						>
							Matrix
						</a>{" "}
						or via{" "}
						<a
							href={`mailto:${CONTACT.email}`}
							className={`${INLINE_LINK} u-email`}
						>
							E-mail
						</a>
						.
					</p>
					<p className="mt-3 text-[15px] leading-relaxed text-subtext0">
						I am always open for any collaborations, or just a quick chat.
					</p>
				</div>
			</div>
		</div>
	);
}
