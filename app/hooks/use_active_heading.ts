import { useEffect, useState } from "react";
import { watchFrames } from "./frame_watch";

/** A heading is active once its top passes this close to the viewport top. */
const EDGE = 120;

/** Tracks the last heading that has passed just below the sticky header. */
export function useActiveHeading(ids: string[]): string | null {
	const [active, setActive] = useState<string | null>(ids[0] ?? null);

	useEffect(() => {
		if (!ids.length) return;

		const elements = ids
			.map((id) => document.getElementById(id))
			.filter((element): element is HTMLElement => Boolean(element));

		const update = () => {
			let current = elements[0]?.id ?? null;
			for (const element of elements) {
				if (element.getBoundingClientRect().top > EDGE) break;
				current = element.id;
			}
			setActive(current);
		};

		return watchFrames(update, {
			observe: document.body,
			extraEvents: ["hashchange"],
		});
	}, [ids]);

	return active;
}
