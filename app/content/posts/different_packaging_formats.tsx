import { PostHeading, Prose } from "~/components/post/prose";
import type { Section } from "~/content/posts";

export default function Post() {
	return (
		<Prose>
			<PostHeading level={2} id="what-will-this-article-be-about">
				What Will This Article Be about
			</PostHeading>
			<p>
				I will tell you about every packaging format on Linux I know. I will
				also compare its advantages and disadvantages.
			</p>
			<PostHeading
				level={2}
				id="will-i-find-out-which-packaging-format-is-the-best"
			>
				Will I Find out Which Packaging Format is the Best?
			</PostHeading>
			<p>
				<strong>No.</strong>
				{
					" This is not at all what I want to achieve. Each packaging format has its own advantages and disadvantages. You should "
				}
				<strong>always</strong>
				{" build your own opinion and decide what suits you best."}
			</p>
			<PostHeading level={2} id="debian-package-deb">
				Debian Package (.deb)
			</PostHeading>
			<PostHeading level={3} id="advantages">
				Advantages
			</PostHeading>
			<ul>
				<li>
					Dependency management Deb packages can specify dependencies, ensuring
					proper installation of required software.
				</li>
				<li>
					Comprehensive metadata Allows for version tracking, package
					descriptions, and maintainer information.
				</li>
				<li>
					Widely supported Used on Ubuntu and Debian-based distributions, making
					it one of the most common packaging formats.
				</li>
			</ul>
			<PostHeading level={3} id="disadvantages">
				Disadvantages
			</PostHeading>
			<ul>
				<li>
					Variability Different distributions might handle .deb packages
					slightly differently, leading to potential compatibility issues.
				</li>
				<li>
					Learning curve Packaging can be complex for newcomers due to the
					intricacies of Debian packaging policies.
				</li>
			</ul>
			<PostHeading level={3} id="use-cases">
				Use Cases
			</PostHeading>
			<ul>
				<li>Suitable for Debian and Ubuntu-based systems.</li>
				<li>Commonly used for system packages, libraries, and applications.</li>
			</ul>
			<PostHeading level={2} id="rpm-package-rpm">
				RPM Package (.rpm)
			</PostHeading>
			<PostHeading level={3} id="advantages-2">
				Advantages
			</PostHeading>
			<ul>
				<li>
					Dependency management RPM packages allow explicit dependencies for
					proper software installation.
				</li>
				<li>
					Well-documented A standardized format with extensive documentation and
					tools for package management.
				</li>
				<li>
					Wide adoption Popular in Red Hat-based distributions like Fedora and
					RHEL.
				</li>
			</ul>
			<PostHeading level={3} id="disadvantages-2">
				Disadvantages
			</PostHeading>
			<ul>
				<li>
					Package naming Differing naming conventions across distributions can
					lead to confusion.
				</li>
				<li>
					Dependency issues While dependency management is supported, conflicts
					can still arise.
				</li>
			</ul>
			<PostHeading level={3} id="use-cases-2">
				Use Cases
			</PostHeading>
			<ul>
				<li>
					Best suited for Red Hat-based distributions like Fedora and RHEL.
				</li>
				<li>Used for system-level software, libraries, and applications.</li>
			</ul>
			<PostHeading level={2} id="snap-package">
				Snap Package
			</PostHeading>
			<PostHeading level={3} id="advantages-3">
				Advantages
			</PostHeading>
			<ul>
				<li>
					Cross-distribution support Works on various Linux distributions,
					reducing compatibility concerns.
				</li>
				<li>
					Isolation Snap packages are sandboxed, providing security and reducing
					conflicts between applications.
				</li>
				<li>
					Automatic updates Snap packages can be updated automatically, ensuring
					users have the latest versions.
				</li>
			</ul>
			<PostHeading level={3} id="disadvantages-3">
				Disadvantages
			</PostHeading>
			<ul>
				<li>
					Larger package size Due to bundling dependencies, snap packages can be
					larger than traditional packages.
				</li>
				<li>
					Resource usage The sandboxing mechanism might increase resource usage
					compared to traditional packages.
				</li>
				<li>
					Automatic updates Snap packages can or will be updated automatically,
					which removes the control a user has.
				</li>
				<li>Really slow first startup time.</li>
				<li>
					<strong>Backend is not open-source</strong>
				</li>
			</ul>
			<PostHeading level={3} id="use-cases-3">
				Use Cases
			</PostHeading>
			<ul>
				<li>
					Suitable for distributing applications that need to run consistently
					across different Linux distributions.
				</li>
				<li>Suitable and developed for server use.</li>
				<li>
					Useful for user-friendly applications where automatic updates are
					desirable.
				</li>
			</ul>
			<PostHeading level={2} id="flatpak">
				Flatpak
			</PostHeading>
			<PostHeading level={3} id="advantages-4">
				Advantages
			</PostHeading>
			<ul>
				<li>
					Cross-distribution support Like snaps, Flatpak provides portability
					across different Linux distributions.
				</li>
				<li>
					Sandbox isolation Applications are isolated from the host system,
					enhancing security and minimizing conflicts.
				</li>
				<li>
					Version flexibility Flatpak allows different applications to use
					different library versions.
				</li>
			</ul>
			<PostHeading level={3} id="disadvantages-4">
				Disadvantages
			</PostHeading>
			<ul>
				<li>
					Larger package size Similar to snaps, Flatpak packages can be larger
					due to bundled dependencies.
				</li>
				<li>
					Learning curve Setting up and maintaining Flatpak repositories can be
					complex.
				</li>
			</ul>
			<PostHeading level={3} id="use-cases-4">
				Use Cases
			</PostHeading>
			<ul>
				<li>
					Useful for applications that need consistent environments across
					various Linux distributions.
				</li>
				<li>
					Particularly valuable for applications with complex dependencies or
					varying library requirements.
				</li>
			</ul>
			<PostHeading level={2} id="appimage">
				AppImage
			</PostHeading>
			<PostHeading level={3} id="advantages-5">
				Advantages
			</PostHeading>
			<ul>
				<li>
					No installation required AppImage packages are standalone and can be
					run without installation.
				</li>
				<li>
					Portability Works on various Linux distributions, providing a
					consistent application experience.
				</li>
				<li>
					Easy distribution Developers only need to provide a single package for
					multiple distributions.
				</li>
			</ul>
			<PostHeading level={3} id="disadvantages-5">
				Disadvantages
			</PostHeading>
			<ul>
				<li>
					Limited integration AppImages might not integrate as deeply with the
					host system as other formats.
				</li>
				<li>
					Lack of centralized updates Updates are managed by the application
					itself, potentially leading to inconsistent experiences.
				</li>
			</ul>
			<PostHeading level={3} id="use-cases-5">
				Use Cases
			</PostHeading>
			<ul>
				<li>
					Useful for distributing standalone applications that don't need
					extensive system integration.
				</li>
				<li>
					Great for quick testing, running portable tools, or trying out
					software without installation.
				</li>
			</ul>
		</Prose>
	);
}

export const sections: Section[] = [
	{
		id: "what-will-this-article-be-about",
		text: "What Will This Article Be about",
		level: 2,
	},
	{
		id: "will-i-find-out-which-packaging-format-is-the-best",
		text: "Will I Find out Which Packaging Format is the Best?",
		level: 2,
	},
	{ id: "debian-package-deb", text: "Debian Package (.deb)", level: 2 },
	{ id: "advantages", text: "Advantages", level: 3 },
	{ id: "disadvantages", text: "Disadvantages", level: 3 },
	{ id: "use-cases", text: "Use Cases", level: 3 },
	{ id: "rpm-package-rpm", text: "RPM Package (.rpm)", level: 2 },
	{ id: "advantages-2", text: "Advantages", level: 3 },
	{ id: "disadvantages-2", text: "Disadvantages", level: 3 },
	{ id: "use-cases-2", text: "Use Cases", level: 3 },
	{ id: "snap-package", text: "Snap Package", level: 2 },
	{ id: "advantages-3", text: "Advantages", level: 3 },
	{ id: "disadvantages-3", text: "Disadvantages", level: 3 },
	{ id: "use-cases-3", text: "Use Cases", level: 3 },
	{ id: "flatpak", text: "Flatpak", level: 2 },
	{ id: "advantages-4", text: "Advantages", level: 3 },
	{ id: "disadvantages-4", text: "Disadvantages", level: 3 },
	{ id: "use-cases-4", text: "Use Cases", level: 3 },
	{ id: "appimage", text: "AppImage", level: 2 },
	{ id: "advantages-5", text: "Advantages", level: 3 },
	{ id: "disadvantages-5", text: "Disadvantages", level: 3 },
	{ id: "use-cases-5", text: "Use Cases", level: 3 },
];
