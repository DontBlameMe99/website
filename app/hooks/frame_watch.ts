type WatchFramesOptions = {
	/** Events beyond scroll and resize that also schedule a frame. */
	extraEvents?: readonly string[];
	/** The element whose size changes schedule a frame. */
	observe: Element;
};

/**
 * The scroll plumbing shared by the reading progress bar and the active heading
 * list: run `update` now, then once per animation frame after a scroll, a
 * resize, an extra event, or a change in the observed element's size. Returns
 * the teardown.
 */
export function watchFrames(
	update: () => void,
	{ extraEvents = [], observe }: WatchFramesOptions,
): () => void {
	let frame = 0;
	const run = () => {
		frame = 0;
		update();
	};
	const schedule = () => {
		if (!frame) frame = requestAnimationFrame(run);
	};

	update();
	window.addEventListener("scroll", schedule, { passive: true });
	window.addEventListener("resize", schedule);
	for (const name of extraEvents) window.addEventListener(name, schedule);
	const observer = new ResizeObserver(schedule);
	observer.observe(observe);

	return () => {
		cancelAnimationFrame(frame);
		window.removeEventListener("scroll", schedule);
		window.removeEventListener("resize", schedule);
		for (const name of extraEvents) window.removeEventListener(name, schedule);
		observer.disconnect();
	};
}
