import Body, { sections } from "~/content/posts/different_packaging_formats";
import { PostPage, postMeta } from "~/routes/blog/post";

export const meta = postMeta("different_packaging_formats");

export default function Post() {
	return (
		<PostPage
			slug="different_packaging_formats"
			sections={sections}
			Body={Body}
		/>
	);
}
