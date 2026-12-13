export type PostMeta = {
	title: string;
	date: string;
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
	powerful_kotlin_features_you_should_know: {
		title: "Powerful Kotlin features you should know",
		date: "2023-06-20",
		tags: ["kotlin", "programming"],
		minutes: 7,
		words: 1310,
	},
	programming_with_just_vibes: {
		title: "Programming with just vibes",
		date: "2026-11-19",
		tags: ["ai", "programming", "tools"],
		minutes: 12,
		words: 2632,
	},
	what_is_this_new_website_design: {
		title: "What is this new website design?",
		date: "2025-10-18",
		tags: ["design"],
		minutes: 7,
		words: 1620,
	},
	the_psychology_of_social_media_addiction: {
		title: "The psychology of social media addiction",
		date: "2023-09-02",
		tags: ["psychology"],
		minutes: 5,
		words: 1331,
	},
	the_perfect_productivity_system: {
		title: "The perfect productivity system",
		date: "2025-06-28",
		tags: ["productivity", "notes"],
		minutes: 6,
		words: 1464,
	},
	switching_from_youtube_to_freetube: {
		title: "Switching from YouTube to FreeTube",
		date: "2023-07-10",
		tags: ["privacy"],
		minutes: 6,
		words: 1354,
	},
	supercharging_linux_productivity: {
		title: "Supercharging Linux productivity",
		date: "2023-06-27",
		tags: ["linux", "productivity"],
		minutes: 11,
		words: 2280,
	},
	secret_linux_cli_tools_you_should_know: {
		title: "Secret Linux CLI tools you should know",
		date: "2023-06-29",
		tags: ["linux", "cli", "tools"],
		minutes: 13,
		words: 2591,
	},
	replacing_obsidian_with_neovim_and_typst: {
		title: "Replacing Obsidian with Neovim and Typst",
		date: "2026-07-22",
		tags: ["notes"],
		minutes: 13,
		words: 3195,
	},
	learning_to_use_a_split_keyboard: {
		title: "Learning to use a split keyboard",
		date: "2023-06-16",
		tags: ["keyboard", "health"],
		minutes: 6,
		words: 1396,
	},
	learning_to_learn: {
		title: "Learning to learn",
		date: "2024-09-29",
		tags: ["learning", "psychology", "productivity"],
		minutes: 6,
		words: 1446,
	},
	learning_colemak_dh: {
		title: "Learning Colemak DH",
		date: "2023-06-11",
		tags: ["keyboard", "health"],
		minutes: 3,
		words: 898,
	},
	is_nixos_the_perfect_linux_distribution_for_you: {
		title: "Is NixOS the Perfect Linux Distribution for You",
		date: "2025-09-13",
		tags: ["linux"],
		minutes: 9,
		words: 2228,
	},
	i_found_a_better_alternative_to_logseq: {
		title: "I found a better alternative to Logseq",
		date: "2025-05-15",
		tags: ["notes"],
		minutes: 7,
		words: 1663,
	},
	different_packaging_formats: {
		title: "Different packaging formats",
		date: "2023-08-20",
		tags: ["linux", "packages"],
		minutes: 3,
		words: 551,
	},
	comparing_mobile_os: {
		title: "Comparing mobile OS",
		date: "2023-07-14",
		tags: ["privacy", "mobile"],
		minutes: 7,
		words: 1364,
	},
	becoming_private_online: {
		title: "Becoming private online",
		date: "2023-08-27",
		tags: ["privacy"],
		minutes: 7,
		words: 1600,
	},
	backups_you_only_want_them_once_you_need_them: {
		title: "Backups - You only want them once you need them",
		date: "2025-11-12",
		tags: ["backups", "privacy", "linux"],
		minutes: 5,
		words: 1456,
	},
} satisfies Record<string, PostMeta>;

export type PostSlug = keyof typeof postEntries;

export const postSlugs = Object.keys(postEntries) as PostSlug[];
