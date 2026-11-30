import { sitemap } from "~/lib/feeds";
import { feedResponse } from "./feed_response";

export function loader() {
	return feedResponse(sitemap(), "application/xml; charset=utf-8");
}
