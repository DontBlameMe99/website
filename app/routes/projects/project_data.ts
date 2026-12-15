import type { PROJECTS } from "~/lib/site";

export type Project = (typeof PROJECTS)[number];

export type ProjectLink = { label: string; href: string };

/**
 * Prototype detail content per project, summarized from each project's own
 * README or store page. A detail with no entry falls back to the blurb,
 * so every project still opens with something true.
 */
export type ProjectDetail = {
	slug: string;
	description: string;
	features: string[];
	install?: string;
	/** Self-hosted hero screenshot or banner, resized for its slot. */
	image?: string;
	/** Contain keeps portrait phone screenshots whole instead of cropping them. */
	imageFit?: "cover" | "contain";
	imageAlt?: string;
	/** Intrinsic hero dimensions, so the image box reserves space pre-load. */
	imageWidth?: number;
	imageHeight?: number;
	/** Label for the main outbound link. Defaults to a host-aware label. */
	primaryLabel?: string;
	links: ProjectLink[];
};

const DETAILS: ProjectDetail[] = [
	{
		slug: "nix-dotfiles",
		description:
			"My personal NixOS setup, built to be easy to extend and carry across machines.",
		features: [
			"Built with Nix flakes for reproducible installs",
			"Home Manager lives inside the system modules",
			"Secrets stay encrypted with SOPS and age",
		],
		install:
			"git clone https://codeberg.org/DontBlameMe/nix_dotfiles.git /tmp/nixos && cd /tmp/nixos\nsudo nixos-install --flake /tmp/nixos#YOUR_HOST",
		image: "/images/projects/heroes/nix.webp",
		imageAlt: "The desktop with one terminal open",
		links: [],
	},
	{
		slug: "typo",
		description:
			"Notes in plain Typst files, kept in a folder on your phone. No account and no sync service. The files are yours.",
		features: [
			"Search every note by name and content",
			"Edit the source and read the compiled PDF on one screen",
			"Smart completion while you write",
			"New notes start from your own template",
		],
		image: "/images/projects/heroes/typo.webp",
		imageAlt: "The Typo source editor with Typst syntax highlighting",
		imageFit: "contain",
		imageWidth: 420,
		imageHeight: 884,
		links: [
			{
				label: "Releases",
				href: "https://github.com/DontBlameMe99/typo/releases",
			},
			{
				label: "Latest release",
				href: "https://github.com/DontBlameMe99/typo/releases/latest",
			},
		],
	},
	{
		slug: "ranki",
		description:
			"A fast, Anki-compatible flashcard app for Linux, macOS, Windows, and Android.",
		features: [
			"Imports decks, notes, and review history from Anki",
			"Syncs with AnkiWeb",
			"Scheduling adapts to how you review",
			"Also serves your collection to AI clients",
		],
		install: "nix profile add github:DontBlameMe99/ranki/latest\nranki",
		image: "/images/projects/heroes/ranki.webp",
		imageAlt: "Ranki decks on a phone-sized screen",
		imageFit: "contain",
		imageWidth: 390,
		imageHeight: 844,
		links: [
			{
				label: "Latest release",
				href: "https://github.com/DontBlameMe99/ranki/releases/latest",
			},
			{ label: "Binary cache", href: "https://ranki.cachix.org" },
		],
	},
	{
		slug: "selvage",
		description:
			"Edit the same file together, each in your own editor. The server is yours to run, and nobody needs an account.",
		features: [
			"An invite link is the whole permission",
			"Guests only see the folder you share",
			"Works from VS Code, Neovim, JetBrains, the browser, and AI agents",
			"An open spec, so new editors can join in",
		],
		install:
			"docker run -d --rm --name selvaged-solo -p 127.0.0.1:8081:8080 ghcr.io/selvage-protocol/selvaged:latest",
		image: "/images/projects/heroes/selvage.webp",
		imageAlt: "Selvage banner",
		imageFit: "contain",
		imageWidth: 800,
		imageHeight: 800,
		primaryLabel: "Open the site",
		links: [
			{
				label: "Specification",
				href: "https://github.com/selvage-protocol/specification",
			},
			{
				label: "Reference server",
				href: "https://github.com/selvage-protocol/reference_server",
			},
			{ label: "GitHub org", href: "https://github.com/selvage-protocol" },
		],
	},
	{
		slug: "based-challenges",
		description:
			"A free Minecraft plugin that twists the game with challenges, enhancements, and objectives you pick yourself.",
		features: [
			"Dozens of challenges, from reversed gravity to the floor is lava",
			"Optional enhancements like backpacks, vein miner, or old combat",
			"Win conditions from first death to every advancement",
			"Set it all up in a GUI, then start with one command",
		],
		image: "/images/projects/heroes/based-challenges.webp",
		imageAlt: "Every challenge listed in the plugin GUI",
		links: [
			{
				label: "Source",
				href: "https://codeberg.org/DontBlameMe/BasedChallenges",
			},
			{
				label: "Releases",
				href: "https://codeberg.org/DontBlameMe/BasedChallenges/releases",
			},
		],
	},
	{
		slug: "find-conflict",
		description:
			"Syncthing leaves conflict copies behind. This finds them all and helps you settle each one.",
		features: [
			"Keep the original, the copy, or both",
			"Safe dry runs before anything changes",
			"Scriptable with JSON output",
			"Respects your ignore files",
		],
		install: "cargo install find_conflict",
		image:
			"https://codeberg.org/DontBlameMe/find_conflict/raw/branch/main/example/usage.gif",
		imageAlt: "Find Conflict resolving conflicts in the TUI",
		links: [
			{
				label: "Releases",
				href: "https://codeberg.org/DontBlameMe/find_conflict/releases",
			},
		],
	},
	{
		slug: "new-project",
		description:
			"Start a new project from a template in one command, from a local folder or any major git host.",
		features: [
			"Templates from your folders, GitHub, Codeberg, or GitLab",
			"Your project name fills itself into the template files",
			"Works with self-hosted git servers too",
		],
		install:
			"nix profile add git+https://codeberg.org/dontblameme/new_project.git",
		image:
			"https://codeberg.org/DontBlameMe/new_project/raw/branch/main/examples/help.gif",
		imageAlt: "new_project help output",
		links: [],
	},
	{
		slug: "banki",
		description: "Your due Ranki cards, counted right in your Noctalia bar.",
		features: [
			"New, learning, and review counts at a glance",
			"Click to open Ranki, right-click to refresh",
			"Keeps the last count if Ranki is unreachable",
		],
		install:
			"noctalia msg plugins source add banki git https://github.com/DontBlameMe99/banki.git\nnoctalia msg plugins enable dontblameme/banki",
		image: "/images/projects/heroes/banki.webp",
		imageAlt: "Banki plugin banner for the Noctalia bar",
		links: [
			{
				label: "Releases",
				href: "https://github.com/DontBlameMe99/banki/releases",
			},
		],
	},
	{
		slug: "timed",
		description:
			"Countdown timers from your Noctalia bar or launcher, with a notification when time is up.",
		features: [
			"Flexible durations like 1h30m, or a plain number for minutes",
			"Pause, resume, or stop timers from the panel",
			"An optional message saying what the timer was for",
		],
		install:
			"noctalia msg plugins source add timed git https://github.com/DontBlameMe99/timed.git\nnoctalia msg plugins enable dontblameme/timed",
		image: "/images/projects/heroes/timed.webp",
		imageAlt: "Timed plugin banner showing two running timers",
		links: [
			{
				label: "Releases",
				href: "https://github.com/DontBlameMe99/timed/releases",
			},
			{
				label: "Plugin docs",
				href: "https://github.com/DontBlameMe99/timed/blob/main/timed/README.md",
			},
		],
	},
	{
		slug: "inkbit",
		description:
			"A tiny bar indicator that shows whether your note has text, so you can jump to it with a click.",
		features: [
			"Color tells has text, empty, or missing at a glance",
			"Can watch a single heading inside the note",
			"Only redraws when something changes",
		],
		install:
			"noctalia msg plugins source add inkbit git https://github.com/DontBlameMe99/inkbit.git\nnoctalia msg plugins enable dontblameme/inkbit",
		image: "/images/projects/heroes/inkbit.webp",
		imageAlt: "Inkbit plugin banner with a note tooltip",
		links: [
			{
				label: "Releases",
				href: "https://github.com/DontBlameMe99/inkbit/releases",
			},
			{
				label: "Plugin docs",
				href: "https://github.com/DontBlameMe99/inkbit/blob/main/inkbit/README.md",
			},
		],
	},
	{
		slug: "based-utils",
		description:
			"The utility library behind my Minecraft plugins, so they do not all rebuild the same basics from scratch.",
		features: [
			"Reusable building blocks for everyday plugin work",
			"Saves the repetitive plumbing in every new plugin",
			"Full API documentation online",
		],
		links: [
			{ label: "Source", href: "https://codeberg.org/DontBlameMe/BasedUtils" },
			{
				label: "Documentation",
				href: "https://dontblameme.codeberg.page/basedutils/",
			},
			{
				label: "Releases",
				href: "https://codeberg.org/DontBlameMe/BasedUtils/releases",
			},
		],
	},
];

const bySlug = new Map(DETAILS.map((detail) => [detail.slug, detail]));

/** The detail record for a project, with the blurb as the floor. */
export function detailFor(project: Project): ProjectDetail {
	return (
		bySlug.get(project.slug) ?? {
			slug: project.slug,
			description: project.blurb,
			features: [],
			links: [],
		}
	);
}
