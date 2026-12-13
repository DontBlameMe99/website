import Body, { sections } from "~/content/posts/comparing_mobile_os";
import { PostPage, postMeta } from "~/routes/blog/post";

export const meta = postMeta("comparing_mobile_os");

export default function Post() {
	return (
		<PostPage slug="comparing_mobile_os" sections={sections} Body={Body} />
	);
}
