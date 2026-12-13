import Body, {
	sections,
} from "~/content/posts/secret_linux_cli_tools_you_should_know";
import { PostPage, postMeta } from "~/routes/blog/post";

export const meta = postMeta("secret_linux_cli_tools_you_should_know");

export default function Post() {
	return (
		<PostPage
			slug="secret_linux_cli_tools_you_should_know"
			sections={sections}
			Body={Body}
		/>
	);
}
