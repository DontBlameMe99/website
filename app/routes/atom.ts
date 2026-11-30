import { atom } from "~/lib/feeds";
import { feedResponse } from "./feed_response";

export function loader() {
	return feedResponse(atom(), "application/atom+xml; charset=utf-8");
}
