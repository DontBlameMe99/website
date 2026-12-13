import Body, {
	sections,
} from "~/content/posts/powerful_kotlin_features_you_should_know";
import { PostPage, postMeta } from "~/routes/blog/post";

export const meta = postMeta("powerful_kotlin_features_you_should_know");

export default function Post() {
	return (
		<PostPage
			slug="powerful_kotlin_features_you_should_know"
			sections={sections}
			Body={Body}
		/>
	);
}
