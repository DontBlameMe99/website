/** The tinted box a glass interface slides under the active control. */
export function GlassMarker({ visible }: { visible: boolean }) {
	return visible ? <span aria-hidden="true" className="glass-marker" /> : null;
}
