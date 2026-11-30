/**
 * Jumps every running animation to its end and removes looping ones. Capture
 * pairs must show the same frame apart from the text fill: a bar growing
 * between the two shots would otherwise read as ink.
 *
 * Self-contained: injected with `Function.prototype.toString`.
 */
export function finishAnimations(): number {
	let done = 0;
	for (const animation of document.getAnimations()) {
		try {
			const timing = animation.effect?.getTiming();
			if (timing && timing.iterations === Number.POSITIVE_INFINITY) {
				animation.cancel();
				done++;
				continue;
			}
			animation.finish();
			done++;
		} catch {
			try {
				animation.cancel();
				done++;
			} catch {
				// Nothing left to do with an animation that cannot settle.
			}
		}
	}
	return done;
}
