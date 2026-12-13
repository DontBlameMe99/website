import Body, {
	sections,
} from "~/content/posts/supercharging_linux_productivity";
import { PostPage, postMeta } from "~/routes/blog/post";

export const meta = postMeta("supercharging_linux_productivity");

export default function Post() {
	return (
		<PostPage
			slug="supercharging_linux_productivity"
			sections={sections}
			Body={Body}
		/>
	);
}
