import { cn } from "~/lib/utils";
// Post-only reading styles. Imported here so Vite ships them with the post
// route chunks instead of in the core sheet every page downloads.
import "~/styles/prose.css";

/** The one wrapper every post body uses, so prose styles stay in one place. */
export function Prose({
	children,
	className,
}: {
	children: React.ReactNode;
	className?: string;
}) {
	return <div className={cn("prose-dbm", className)}>{children}</div>;
}

/**
 * A section heading with a real anchor. The link stays out of the text flow
 * until the heading is hovered or the link itself has focus.
 */
export function PostHeading({
	level,
	id,
	children,
}: {
	level: 2 | 3 | 4 | 5;
	id: string;
	children: React.ReactNode;
}) {
	const Tag = `h${level}` as "h2" | "h3" | "h4" | "h5";
	// Each heading points at its own section, so each link needs its own name.
	const name = `Link to ${id.replaceAll("-", " ")}`;
	return (
		<Tag id={id} className="group/heading relative">
			{/* biome-ignore lint/a11y/useAnchorContent: the label names the section */}
			<a href={`#${id}`} aria-label={name} className="heading-anchor">
				<span aria-hidden="true">#</span>
			</a>
			{children}
		</Tag>
	);
}

/**
 * Post images are lazy, decodable, and can be opened on their own. AVIF sources
 * use the original upload as a fallback, so the link always opens full size.
 * The alt text carries the meaning. The caption repeats it for sighted readers,
 * so it is hidden from screen readers to avoid announcing the same sentence twice.
 */
export function PostImage({
	src,
	avifSrcSet,
	alt,
	width,
	height,
}: {
	src: string;
	avifSrcSet?: string;
	alt: string;
	width: number;
	height: number;
}) {
	const image = (
		<img
			src={src}
			alt={alt}
			width={width}
			height={height}
			loading="lazy"
			decoding="async"
		/>
	);

	return (
		<figure>
			<a
				href={src}
				target="_blank"
				rel="noreferrer"
				aria-label={alt ? `Open full size: ${alt}` : "Open full size"}
			>
				{avifSrcSet ? (
					<picture>
						<source
							srcSet={avifSrcSet}
							sizes="(max-width: 768px) calc(100vw - 40px), 700px"
							type="image/avif"
						/>
						{image}
					</picture>
				) : (
					image
				)}
			</a>
			{alt ? <figcaption aria-hidden="true">{alt}</figcaption> : null}
		</figure>
	);
}
