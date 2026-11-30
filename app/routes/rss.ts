import { rss } from "~/lib/feeds";
import { feedResponse } from "./feed_response";

export function loader() {
	return feedResponse(rss(), "application/rss+xml; charset=utf-8");
}
