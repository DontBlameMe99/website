export const SITE = {
	name: "DontBlameMe",
	url: "https://dontblameme.dev",
	description:
		"Personal site and blog of DontBlameMe: self-taught developer writing about privacy, Linux, NixOS, note taking and whatever else survives the tinkering.",
};

export const SOCIALS = [
	{ label: "Codeberg", href: "https://git.dontblameme.dev", icon: "codeberg" },
	{
		label: "Mastodon",
		href: "https://mastodon.dontblameme.dev",
		icon: "mastodon",
	},
	{ label: "Matrix", href: "https://matrix.dontblameme.dev", icon: "matrix" },
	{ label: "Twitch", href: "https://twitch.dontblameme.dev", icon: "twitch" },
	{ label: "GitHub", href: "https://github.dontblameme.dev", icon: "github" },
	{ label: "Email", href: "mailto:contact@dontblameme.dev", icon: "mail" },
] as const;

export const CONTACT = {
	email: "contact@dontblameme.dev",
	matrix: "https://matrix.dontblameme.dev",
};

export const PROJECTS = [
	{
		name: "Nix Dotfiles",
		slug: "nix-dotfiles",
		blurb: "My personal NixOS configuration.",
		href: "https://codeberg.org/DontBlameMe/nix_dotfiles",
		icon: "/images/projects/nixdotfiles.webp",
		kind: "config",
	},
	{
		name: "Typo",
		slug: "typo",
		blurb: "Typst notes in a plain folder on Android.",
		href: "https://github.com/DontBlameMe99/typo",
		icon: "/images/projects/typo.webp",
		kind: "android",
	},
	{
		name: "Ranki",
		slug: "ranki",
		blurb: "Flashcards in Rust for standard Anki collections.",
		href: "https://github.com/DontBlameMe99/ranki",
		icon: "/images/projects/ranki.webp",
		kind: "app",
	},
	{
		name: "Selvage",
		slug: "selvage",
		blurb: "Multi-User programming across all editors.",
		href: "https://selvage.dontblameme.dev",
		icon: "/images/projects/selvage.webp",
		kind: "app",
	},
	{
		name: "Based Challenges",
		slug: "based-challenges",
		blurb: "Minecraft plugin that adds fun challenges.",
		href: "https://modrinth.com/plugin/basedchallenges",
		icon: "/images/projects/basedchallenges.webp",
		kind: "plugin",
	},
	{
		name: "Find Conflict",
		slug: "find-conflict",
		blurb: "Finds Syncthing conflicts and settles each in a TUI.",
		href: "https://codeberg.org/DontBlameMe/find_conflict",
		icon: "/images/projects/findconflict.webp",
		kind: "tool",
	},
	{
		name: "New Project",
		slug: "new-project",
		blurb: "Creates new projects from local, or Git-Host templates.",
		href: "https://codeberg.org/DontBlameMe/new_project",
		icon: "/images/projects/newproject.webp",
		kind: "tool",
	},
	{
		name: "Banki",
		slug: "banki",
		blurb: "Due Ranki cards in your Noctalia bar.",
		href: "https://github.com/DontBlameMe99/banki",
		icon: "/images/projects/banki.webp",
		kind: "noctalia",
	},
	{
		name: "Timed",
		slug: "timed",
		blurb: "Countdown timers in your Noctalia bar.",
		href: "https://github.com/DontBlameMe99/timed",
		icon: "/images/projects/timed.webp",
		kind: "noctalia",
	},
	{
		name: "Inkbit",
		slug: "inkbit",
		blurb: "Noctalia bar indicator for when a note contains text.",
		href: "https://github.com/DontBlameMe99/inkbit",
		icon: "/images/projects/inkbit.webp",
		kind: "noctalia",
	},
	{
		name: "Based Utils",
		slug: "based-utils",
		blurb: "The utility plugin for professional plugins.",
		href: "https://modrinth.com/plugin/basedutils",
		icon: "/images/projects/basedutils.webp",
		kind: "plugin",
	},
] as const;

export const PAGES = [
	"/",
	"/blog",
	"/projects",
	"/about",
	"/contact",
	"/disclosure",
	"/theme",
] as const;

export const NAV = [
	{ label: "Home", to: "/" },
	{ label: "Blog", to: "/blog" },
	{ label: "Projects", to: "/projects" },
	{ label: "About", to: "/about" },
	{ label: "Contact", to: "/contact" },
	{ label: "Theme", to: "/theme" },
] as const;
