import { PageHeader } from "~/components/layout/page_header";
import { posts } from "~/lib/posts";
import { seo } from "~/lib/seo";
import { useTheme } from "~/lib/theme_context";
import { BlogToolbar } from "./blog_toolbar";
import { PostResults } from "./post_results";
import { TagFilterRow } from "./tag_filter_row";
import { useBlogFilters } from "./use_blog_filters";

export const meta = () =>
	seo({
		title: "Writing",
		description:
			"Everything DontBlameMe has written down: privacy, Linux, NixOS, note taking, keyboards, and the psychology of the feed.",
		url: "/blog",
	});

export default function BlogIndexPage() {
	const { style } = useTheme();
	const {
		query,
		tag,
		newestFirst,
		filtered,
		setQuery,
		clearQuery,
		clearTag,
		toggleSort,
		toggleTag,
		reset,
	} = useBlogFilters();

	return (
		<div>
			<PageHeader
				index="02"
				label="Writing"
				title="Writing"
				lead="Long-form notes on privacy, Linux, and the software I break on purpose. No schedule, no newsletter, no tracking."
			/>

			<search className="mt-12 flex flex-col gap-6">
				<BlogToolbar
					query={query}
					count={filtered.length}
					total={posts.length}
					newestFirst={newestFirst}
					onQuery={setQuery}
					onClearQuery={clearQuery}
					onToggleSort={toggleSort}
				/>

				<TagFilterRow
					tag={tag}
					material={style === "material"}
					glass={style === "glassmorphism"}
					onClear={clearTag}
					onToggle={toggleTag}
				/>
			</search>

			<PostResults posts={filtered} onReset={reset} />
		</div>
	);
}
