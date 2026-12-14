export type PostMeta = {
	title: string;
	description: string;
	date: string;
	updated?: string;
	image?: string;
	tags: string[];
	minutes: number;
	words: number;
};

export type Section = {
	id: string;
	text: string;
	level: 2 | 3 | 4 | 5;
};

/**
 * Metadata for every post, pure data with no body imports, so index pages
 * never download article bodies or their heading lists.
 */
export const postEntries = {
	programming_with_just_vibes: {
		title: "Programming with just vibes",
		description:
			"My current vibe coding setup with AI tools, from chat copy-paste and autocomplete to coding agents, what I kept, what broke, and what it costs me.",
		date: "2026-11-19",
		image: "/og/programming_with_just_vibes.png",
		tags: ["ai", "programming", "tools"],
		minutes: 12,
		words: 2632,
	},
	what_is_this_new_website_design: {
		title: "What is this new website design?",
		description:
			"Why this website was redesigned, how the Obsidian workflow and Quartz changed updates, RSS, links, and the look of every page on the site now.",
		date: "2025-10-18",
		image: "/og/what_is_this_new_website_design.png",
		tags: ["design"],
		minutes: 7,
		words: 1620,
	},
	the_psychology_of_social_media_addiction: {
		title: "The psychology of social media addiction",
		description:
			"What social media addiction is, why endless feeds hook attention, and what the psychology behind compulsive scrolling can tell us about our habits.",
		date: "2023-09-02",
		image: "/og/the_psychology_of_social_media_addiction.png",
		tags: ["psychology"],
		minutes: 5,
		words: 1331,
	},
	the_perfect_productivity_system: {
		title: "The perfect productivity system",
		description:
			"Why there is no perfect productivity system, how I spent 20 hours customizing Notion instead of working, and the simpler setup that replaced it.",
		date: "2025-06-28",
		image: "/og/the_perfect_productivity_system.png",
		tags: ["productivity", "notes"],
		minutes: 6,
		words: 1464,
	},
	switching_from_youtube_to_freetube: {
		title: "Switching from YouTube to FreeTube",
		description:
			"Switching from YouTube to FreeTube: a private desktop client with no account, ads, or tracking, plus the good, the bad, and what I really gave up.",
		date: "2023-07-10",
		image: "/og/switching_from_youtube_to_freetube.png",
		tags: ["privacy"],
		minutes: 6,
		words: 1354,
	},
	replacing_obsidian_with_neovim_and_typst: {
		title: "Replacing Obsidian with Neovim and Typst",
		description:
			"Replacing Obsidian with Neovim and Typst after a blank screen one morning: my new note-taking workflow, setup, and why plain files won for me.",
		date: "2026-07-22",
		image: "/og/replacing_obsidian_with_neovim_and_typst.png",
		tags: ["notes"],
		minutes: 13,
		words: 3195,
	},
	learning_to_use_a_split_keyboard: {
		title: "Learning to use a split keyboard",
		description:
			"Why I really learned to use a split keyboard for arm pain: ergonomics, layers, ortholinear layout, hot-swappable switches, and the ZSA Moonlander.",
		date: "2023-06-16",
		image: "/og/learning_to_use_a_split_keyboard.png",
		tags: ["keyboard", "health"],
		minutes: 6,
		words: 1396,
	},
	learning_to_learn: {
		title: "Learning to learn",
		description:
			"How to learn effectively by learning to learn: procrastination, deep focus, daily habits, and flashcards that make hard study finally stick.",
		date: "2024-09-29",
		image: "/og/learning_to_learn.png",
		tags: ["learning", "psychology", "productivity"],
		minutes: 6,
		words: 1446,
	},
	learning_colemak_dh: {
		title: "Learning Colemak DH",
		description:
			"Learning Colemak DH from absolute zero: why I switched layouts, about 20 hours of practice, typing speed on Monkeytype, and pain that finally eased.",
		date: "2023-06-11",
		image: "/og/learning_colemak_dh.png",
		updated: "2026-12-14",
		tags: ["keyboard", "health"],
		minutes: 4,
		words: 1190,
	},
	is_nixos_the_perfect_linux_distribution_for_you: {
		title: "Is NixOS the Perfect Linux Distribution for You",
		description:
			"Is NixOS the perfect Linux distribution for you? Reproducible systems, flakes, rollbacks, configuration, and whether the trade-offs are worth it.",
		date: "2025-09-13",
		image: "/og/is_nixos_the_perfect_linux_distribution_for_you.png",
		tags: ["linux"],
		minutes: 9,
		words: 2228,
	},
	i_found_a_better_alternative_to_logseq: {
		title: "I found a better alternative to Logseq",
		description:
			"How I switched from Logseq to Obsidian: slow performance, weak LaTeX, sync conflicts, file counts, graphs, and why Obsidian felt much better.",
		date: "2025-05-15",
		image: "/og/i_found_a_better_alternative_to_logseq.png",
		tags: ["notes"],
		minutes: 7,
		words: 1663,
	},
	becoming_private_online: {
		title: "Becoming private online",
		description:
			"How to be private online without moving to the woods: search engines, accounts, tracking, and practical first steps that actually reduce exposure.",
		date: "2023-08-27",
		image: "/og/becoming_private_online.png",
		tags: ["privacy"],
		minutes: 7,
		words: 1600,
	},
	backups_you_only_want_them_once_you_need_them: {
		title: "Backups - You only want them once you need them",
		description:
			"Backups you only want once you need them: encrypted copies on separate disks, the 3-2-1 rule, Borgmatic, and a restore story I will not repeat.",
		date: "2025-11-12",
		image: "/og/backups_you_only_want_them_once_you_need_them.png",
		tags: ["backups", "privacy", "linux"],
		minutes: 5,
		words: 1456,
	},
} satisfies Record<string, PostMeta>;

export type PostSlug = keyof typeof postEntries;

export const postSlugs = Object.keys(postEntries) as PostSlug[];
