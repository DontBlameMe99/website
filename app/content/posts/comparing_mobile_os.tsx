import { PostHeading, Prose } from "~/components/post/prose";
import type { Section } from "~/content/posts";

export default function Post() {
	return (
		<Prose>
			<PostHeading level={2} id="what-is-this-about">
				What is This About?
			</PostHeading>
			<p>
				Welcome! In this article, we are going to explore how different mobile
				operating systems compare. This includes their ability to stop/block
				tracking, turn off individual app permissions, and the Privacy features
				provided by the operating systems themselves.
			</p>
			<p>
				<strong>Caution:</strong>
				{
					" I don't own each device running each operating system to compare them in person. I am relying on information publicly available on the internet."
				}
			</p>
			<PostHeading level={2} id="how-does-this-work">
				How Does This Work?
			</PostHeading>
			<p>
				I will examine different operating systems (OS) in various categories.
				Each system can earn points: 0/10 in each category. At the end, I will
				list every device with its points, and then we can determine which OS
				performed the best.
			</p>
			<PostHeading level={2} id="which-systems-will-be-compared">
				Which Systems Will Be Compared?
			</PostHeading>
			<p>We will be looking at the following operating systems:</p>
			<ul>
				<li>
					<a href="https://apple.com" target="_blank" rel="noreferrer">
						<strong>Apple iOS</strong>
					</a>
				</li>
				<li>
					<a href="https://android.com" target="_blank" rel="noreferrer">
						<strong>Android (The Google/Most Mobiles Stock variant)</strong>
					</a>
				</li>
				<li>
					<a href="https://lineageos.org" target="_blank" rel="noreferrer">
						<strong>Lineage</strong>
					</a>
				</li>
				<li>
					<a href="https://grapheneos.org" target="_blank" rel="noreferrer">
						<strong>Graphene</strong>
					</a>
				</li>
				<li>
					<a href="https://calyxos.org" target="_blank" rel="noreferrer">
						<strong>Calyx</strong>
					</a>
				</li>
			</ul>
			<PostHeading level={2} id="comparing-the-looks">
				Comparing the Looks
			</PostHeading>
			<p>
				This aspect is entirely subjective. Therefore, I will not assign points
				based on aesthetics. However, you can assign points yourself if you
				wish.
			</p>
			<PostHeading level={3} id="ios">
				iOS
			</PostHeading>
			<ul>
				<li>
					<a
						href="https://img.gadgethacks.com/img/20/42/63790189026990/0/home-screen-customization-just-got-even-better-for-iphone-with-15-important-new-features.w1456.jpg"
						target="_blank"
						rel="noreferrer"
					>
						<strong>Home Screen</strong>
					</a>
				</li>
				<li>
					<a
						href="https://help.apple.com/assets/640A52196275DE31D4371B5E/640A52226275DE31D4371B8B/en_US/4381dff633a14c2d39695ff79e7a3de8.png"
						target="_blank"
						rel="noreferrer"
					>
						<strong>Lock Screen</strong>
					</a>
				</li>
			</ul>
			<PostHeading level={3} id="google-stock-android">
				Google/Stock Android
			</PostHeading>
			<ul>
				<li>
					<a
						href="https://i1.wp.com/9to5google.com/wp-content/uploads/sites/4/2021/10/Google-Android-12-widgets-gmail.jpeg"
						target="_blank"
						rel="noreferrer"
					>
						<strong>Home Screen</strong>
					</a>
				</li>
				<li>
					<a
						href="https://piunikaweb.com/wp-content/uploads/2021/05/Android-12-lock-screen-UI-inline-new.jpg"
						target="_blank"
						rel="noreferrer"
					>
						<strong>Lock Screen</strong>
					</a>
				</li>
			</ul>
			<PostHeading level={3} id="lineage">
				Lineage
			</PostHeading>
			<ul>
				<li>
					<a
						href="https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/LineageOS_16.0_home_screen.png/800px-LineageOS_16.0_home_screen.png"
						target="_blank"
						rel="noreferrer"
					>
						<strong>Home Screen</strong>
					</a>
				</li>
				<li>
					<a
						href="https://xiaomiui.net/wp-content/uploads/2022/04/LineageOS-19.1-Screenshots-13.jpg"
						target="_blank"
						rel="noreferrer"
					>
						<strong>Lock Screen</strong>
					</a>
				</li>
			</ul>
			<PostHeading level={3} id="graphene">
				Graphene
			</PostHeading>
			<ul>
				<li>
					<a
						href="https://upload.wikimedia.org/wikipedia/commons/5/5e/GrapheneOS_Screenshot.png"
						target="_blank"
						rel="noreferrer"
					>
						<strong>Home Screen</strong>
					</a>
				</li>
				<li>
					<a
						href="https://user-images.githubusercontent.com/35931666/206663446-93ae2613-b73d-48a2-acae-c80148ac53c8.JPG"
						target="_blank"
						rel="noreferrer"
					>
						<strong>Lock Screen</strong>
					</a>
				</li>
			</ul>
			<PostHeading level={3} id="calyx">
				Calyx
			</PostHeading>
			<ul>
				<li>
					<a
						href="https://peaceculture.tech/wp-content/uploads/2022/10/Pixel7Pro_CalyxOS_Home_border.png"
						target="_blank"
						rel="noreferrer"
					>
						<strong>Home Screen</strong>
					</a>
				</li>
				<li>
					<strong>Lock Screen</strong>
					{" I was not able to find any image."}
				</li>
			</ul>
			<PostHeading level={2} id="which-company-people-is-the-os-from">
				Which Company/People is the OS From?
			</PostHeading>
			<p>
				It is important to know if the OS you are using is backed by a company
				or private people.
			</p>
			<PostHeading level={3} id="ios-2">
				iOS
			</PostHeading>
			<p>
				{"iOS is owned by "}
				<a href="https://apple.com" target="_blank" rel="noreferrer">
					Apple
				</a>
				{", a multi-billion dollar company driven by profit."}
			</p>
			<p>
				<strong>3/10</strong>
			</p>
			<PostHeading level={3} id="google-stock-android-2">
				Google/Stock Android
			</PostHeading>
			<p>
				{"Stock Android is a modified version of the open-source "}
				<a href="https://android.com" target="_blank" rel="noreferrer">
					Android
				</a>
				{". The companies involved are profit-driven."}
			</p>
			<p>
				<strong>3/10</strong>
			</p>
			<PostHeading level={3} id="lineage-2">
				Lineage
			</PostHeading>
			<p>
				Lineage is primarily community-owned and Developed by the community. It
				is open source.
			</p>
			<p>
				<strong>10/10</strong>
			</p>
			<PostHeading level={3} id="graphene-2">
				Graphene
			</PostHeading>
			<p>
				Graphene is primarily community-owned and Developed by the community. It
				is open source.
			</p>
			<p>
				<strong>10/10</strong>
			</p>
			<PostHeading level={3} id="calyx-2">
				Calyx
			</PostHeading>
			<p>
				Calyx is primarily Developed and maintained by a team led by Daniel
				Micay. It is a community-driven Project to some extent, but most of the
				development and directions are influenced by Micay. It has fewer
				contributions than Lineage or Graphene.
			</p>
			<p>
				<strong>7/10</strong>
			</p>
			<PostHeading level={2} id="scandals">
				Scandals
			</PostHeading>
			<p>
				This aspect is crucial as it reveals how each OS prioritizes your data
				Privacy.
			</p>
			<PostHeading level={3} id="ios-3">
				iOS
			</PostHeading>
			<ul>
				<li>
					Batterygate: Slowing down older iPhones to encourage users to buy new
					ones
				</li>
				<li>
					Siri Privacy Scandal: Accidental activation of Siri led to
					conversations being sent to Apple
				</li>
				<li>
					Antennagate: Holding your finger across the gap between two antenna
					segments could cause dropped calls, etc.
				</li>
				<li>Bendgate: iPhones being susceptible to bending</li>
			</ul>
			<p>
				<strong>2/10</strong>
			</p>
			<PostHeading level={3} id="google-stock-android-3">
				Google/Stock Android
			</PostHeading>
			<ul>
				<li>
					{"This aspect is not easily rated. "}
					<strong>Why?</strong>
					{
						" Because each vendor has its own ROM and therefore its own scandals. Overall, these ROMs have had scandals, so I'll assign a "
					}
					<strong>3/10</strong>
					{" because not all ROMs have had as many scandals."}
				</li>
			</ul>
			<PostHeading level={3} id="lineage-3">
				Lineage
			</PostHeading>
			<ul>
				<li>
					Lineage has also faced Android's stock security vulnerabilities, but
					they were fixed promptly.
				</li>
			</ul>
			<p>
				<strong>10/10</strong>
			</p>
			<PostHeading level={3} id="graphene-3">
				Graphene
			</PostHeading>
			<ul>
				<li>
					{
						"Lineage has also faced Android's stock security vulnerabilities, but they were fixed promptly. There was a scandal about the former lead developer acting oddly, and Louis Rossmann made a "
					}
					<a
						href="https://onion.tube/watch?v=4To-F6W1NT0"
						target="_blank"
						rel="noreferrer"
					>
						YouTube video about it.
					</a>
				</li>
			</ul>
			<p>
				<strong>9/10</strong>
			</p>
			<PostHeading level={3} id="calyx-3">
				Calyx
			</PostHeading>
			<ul>
				<li>
					Calyx has also faced Android's stock security vulnerabilities, but
					they were fixed promptly.
				</li>
			</ul>
			<p>
				<strong>10/10</strong>
			</p>
			<PostHeading level={2} id="update-schedule">
				Update Schedule
			</PostHeading>
			<p>
				A good update schedule is crucial because security patches should not be
				delivered weeks later.
			</p>
			<PostHeading level={3} id="ios-4">
				iOS
			</PostHeading>
			<ul>
				<li>
					<strong>Major Updates:</strong>
					{" Once a year"}
				</li>
				<li>
					<strong>Minor Updates:</strong>
					{" Every few weeks or months"}
				</li>
				<li>
					<strong>Security Fixes:</strong>
					{" ASAP"}
				</li>
			</ul>
			<p>
				<strong>10/10</strong>
			</p>
			<PostHeading level={3} id="google-stock-android-4">
				Google/Stock Android
			</PostHeading>
			<ul>
				<li>
					<strong>Major Updates:</strong>
					{" Annually, typically in the third quarter of the year"}
				</li>
				<li>
					<strong>Security Patches:</strong>
					{" Monthly, but can vary between manufacturers"}
				</li>
			</ul>
			<p>
				<strong>8/10</strong>
			</p>
			<PostHeading level={3} id="lineage-4">
				Lineage
			</PostHeading>
			<ul>
				<li>
					Lineage follows a rolling release model, releasing updates on an
					ongoing basis.
				</li>
				<li>
					<strong>Security Patches:</strong>
					{" Monthly"}
				</li>
			</ul>
			<p>
				<strong>8/10</strong>
			</p>
			<PostHeading level={3} id="graphene-4">
				Graphene
			</PostHeading>
			<ul>
				<li>
					Graphene follows a rolling release model, releasing updates on an
					ongoing basis.
				</li>
				<li>
					<strong>Security Patches:</strong>
					{" ASAP"}
				</li>
			</ul>
			<p>
				<strong>10/10</strong>
			</p>
			<PostHeading level={3} id="calyx-4">
				Calyx
			</PostHeading>
			<ul>
				<li>
					<strong>Updates with Security Patches and more:</strong>
					{" Monthly"}
				</li>
			</ul>
			<p>
				<strong>8/10</strong>
			</p>
			<PostHeading level={2} id="control-over-the-os-applications">
				Control over the OS/Applications
			</PostHeading>
			<PostHeading level={3} id="ios-5">
				iOS
			</PostHeading>
			<p>
				-You can "disable tracking" of some apps (which only (sometimes) makes
				you anonymous)
			</p>
			<ul>
				<li>You can disable the microphone</li>
				<li>You can disable the camera</li>
			</ul>
			<p>
				<strong>7/10</strong>
			</p>
			<PostHeading level={3} id="google-stock-android-5">
				Google/Stock Android
			</PostHeading>
			<ul>
				<li>You can disable the microphone</li>
				<li>You can disable the camera</li>
			</ul>
			<p>
				<strong>5/10</strong>
			</p>
			<PostHeading level={3} id="lineage-5">
				Lineage
			</PostHeading>
			<ul>
				<li>You can disable the microphone</li>
				<li>You can disable the camera</li>
				<li>You can uninstall every app</li>
			</ul>
			<p>
				<strong>8/10</strong>
			</p>
			<PostHeading level={3} id="graphene-5">
				Graphene
			</PostHeading>
			<ul>
				<li>You can disable the microphone</li>
				<li>You can disable the camera</li>
				<li>You can uninstall every app</li>
				<li>You can disable network access for each app</li>
				<li>You can spoof the storage for an app</li>
			</ul>
			<p>
				<strong>10/10</strong>
			</p>
			<PostHeading level={3} id="calyx-5">
				Calyx
			</PostHeading>
			<ul>
				<li>You can disable the microphone</li>
				<li>You can disable the camera</li>
				<li>You can disable network access for each app</li>
				<li>You can uninstall every app</li>
			</ul>
			<p>
				<strong>9/10</strong>
			</p>
			<PostHeading level={2} id="telemetry">
				Telemetry
			</PostHeading>
			<PostHeading level={3} id="ios-6">
				iOS
			</PostHeading>
			<p>
				Apple collects data about you but claims not to sell that data. Whether
				you trust that statement is up to you. I would not trust such a company.
			</p>
			<p>
				<strong>5/10</strong>
			</p>
			<PostHeading level={3} id="google-stock-android-6">
				Google/Stock Android
			</PostHeading>
			<p>
				Google and most other ROMs collect a significant amount of data about
				you. They also sell this data.
			</p>
			<p>
				<strong>1/10</strong>
			</p>
			<PostHeading level={3} id="lineage-6">
				Lineage
			</PostHeading>
			<p>
				Lineage does not collect much data about you. Upon installation, they
				collect an anonymous ID of the device (which changes upon factory
				reset), the device model, the version(s) of their software, the country
				of device registration, and the wireless carrier(s) to which the device
				is actively registered.
			</p>
			<p>
				<strong>7/10</strong>
			</p>
			<PostHeading level={3} id="graphene-6">
				Graphene
			</PostHeading>
			<p>Graphene does not collect any user data by default.</p>
			<p>
				<strong>10/10</strong>
			</p>
			<PostHeading level={3} id="calyx-6">
				Calyx
			</PostHeading>
			<p>Calyx does not collect any user data by default.</p>
			<p>
				<strong>10/10</strong>
			</p>
			<PostHeading level={2} id="software-availability">
				Software Availability
			</PostHeading>
			<PostHeading level={3} id="ios-7">
				iOS
			</PostHeading>
			<p>
				You have the App Store available, where you can find most applications.
			</p>
			<p>
				<strong>7/10</strong>
			</p>
			<PostHeading level={3} id="google-stock-android-7">
				Google/Stock Android
			</PostHeading>
			<p>
				You have access to the Play Store, and you can also install .apk files
				found on the internet.
			</p>
			<p>
				<strong>10/10</strong>
			</p>
			<PostHeading level={3} id="lineage-7">
				Lineage
			</PostHeading>
			<p>
				You have access to the F-Droid store, where you can find only FOSS (Free
				and Open Source Software) applications. If you want Play Store software,
				you need to get used to using the Aurora Store. Overall, this may not be
				as user-friendly for newcomers.
			</p>
			<p>
				<strong>5/10</strong>
			</p>
			<PostHeading level={3} id="graphene-7">
				Graphene
			</PostHeading>
			<p>
				Upon installation, you don't have a pre-installed store. You need to
				manually install F-Droid and proceed from there. However, you have the
				ability to install Play Services and the Play Store in another profile.
			</p>
			<p>
				<strong>6/10</strong>
			</p>
			<PostHeading level={3} id="calyx-7">
				Calyx
			</PostHeading>
			<p>
				You have access to the F-Droid store, where you can find only FOSS
				applications. If you want Play Store software, you need to get used to
				using the Aurora Store. Overall, this may not be as user-friendly for
				newcomers.
			</p>
			<p>
				<strong>5/10</strong>
			</p>
			<PostHeading level={2} id="focus-on-security-and-privacy">
				Focus on Security and Privacy
			</PostHeading>
			<PostHeading level={3} id="ios-8">
				iOS
			</PostHeading>
			<p>
				Advertisements imply the best Privacy and security, but while the
				security is decent, Privacy is not as strong.
			</p>
			<p>
				<strong>7/10</strong>
			</p>
			<PostHeading level={3} id="google-stock-android-8">
				Google/Stock Android
			</PostHeading>
			<p>
				The security is decent (unless you install random .apk files), but
				Privacy is lacking.
			</p>
			<p>
				<strong>5/10</strong>
			</p>
			<PostHeading level={3} id="lineage-8">
				Lineage
			</PostHeading>
			<p>
				The security is nearly the same as Stock Android, but Privacy is
				significantly better.
			</p>
			<p>
				<strong>8/10</strong>
			</p>
			<PostHeading level={3} id="graphene-8">
				Graphene
			</PostHeading>
			<p>
				The security is better than Stock Android. Graphene applies additional
				security patches, enables and integrates more sandboxing, and more.
				Privacy is also the best it can be.
			</p>
			<p>
				<strong>10/10</strong>
			</p>
			<PostHeading level={3} id="calyx-8">
				Calyx
			</PostHeading>
			<p>
				The security is nearly the same as Stock Android. Privacy is also the
				best it can be.
			</p>
			<p>
				<strong>8/10</strong>
			</p>
			<PostHeading level={2} id="results">
				Results
			</PostHeading>
			<p>Here are the total points and ratings for each OS:</p>
			<PostHeading level={3} id="points">
				Points
			</PostHeading>
			<PostHeading level={4} id="ios-9">
				iOS
			</PostHeading>
			<ul>
				<li>
					<strong>Company:</strong>
					<em>3/10</em>
				</li>
				<li>
					<strong>Scandals:</strong>
					<em>2/10</em>
				</li>
				<li>
					<strong>Updates:</strong>
					<em>10/10</em>
				</li>
				<li>
					<strong>Control:</strong>
					<em>7/10</em>
				</li>
				<li>
					<strong>Telemetry:</strong>
					<em>5/10</em>
				</li>
				<li>
					<strong>Software:</strong>
					<em>7/10</em>
				</li>
				<li>
					<strong>Security/Privacy:</strong>
					<em>7/10</em>
				</li>
			</ul>
			<p>
				<strong>
					<em>Total</em>:
				</strong>
				<em>41/70</em>
				<strong>58.57%</strong>
			</p>
			<PostHeading level={4} id="google-stock-android-9">
				Google/Stock Android
			</PostHeading>
			<ul>
				<li>
					<strong>Company:</strong>
					<em>3/10</em>
				</li>
				<li>
					<strong>Scandals:</strong>
					<em>3/10</em>
				</li>
				<li>
					<strong>Updates:</strong>
					<em>8/10</em>
				</li>
				<li>
					<strong>Control:</strong>
					<em>5/10</em>
				</li>
				<li>
					<strong>Telemetry:</strong>
					<em>1/10</em>
				</li>
				<li>
					<strong>Software:</strong>
					<em>10/10</em>
				</li>
				<li>
					<strong>Security/Privacy:</strong>
					<em>5/10</em>
				</li>
			</ul>
			<p>
				<strong>
					<em>Total</em>:
				</strong>
				<em>35/70</em>
				<strong>50%</strong>
			</p>
			<PostHeading level={4} id="lineage-9">
				Lineage
			</PostHeading>
			<ul>
				<li>
					<strong>Company:</strong>
					<em>10/10</em>
				</li>
				<li>
					<strong>Scandals:</strong>
					<em>10/10</em>
				</li>
				<li>
					<strong>Updates:</strong>
					<em>8/10</em>
				</li>
				<li>
					<strong>Control:</strong>
					<em>8/10</em>
				</li>
				<li>
					<strong>Telemetry:</strong>
					<em>7/10</em>
				</li>
				<li>
					<strong>Software:</strong>
					<em>5/10</em>
				</li>
				<li>
					<strong>Security/Privacy:</strong>
					<em>8/10</em>
				</li>
			</ul>
			<p>
				<strong>
					<em>Total</em>:
				</strong>
				<em>56/70</em>
				<strong>80%</strong>
			</p>
			<PostHeading level={4} id="graphene-9">
				Graphene
			</PostHeading>
			<ul>
				<li>
					<strong>Company:</strong>
					<em>10/10</em>
				</li>
				<li>
					<strong>Scandals:</strong>
					<em>9/10</em>
				</li>
				<li>
					<strong>Updates:</strong>
					<em>10/10</em>
				</li>
				<li>
					<strong>Control:</strong>
					<em>10/10</em>
				</li>
				<li>
					<strong>Telemetry:</strong>
					<em>10/10</em>
				</li>
				<li>
					<strong>Software:</strong>
					<em>6/10</em>
				</li>
				<li>
					<strong>Security/Privacy:</strong>
					<em>10/10</em>
				</li>
			</ul>
			<p>
				<strong>
					<em>Total</em>:
				</strong>
				<em>65/70</em>
				<strong>92.85%</strong>
			</p>
			<PostHeading level={4} id="calyx-9">
				Calyx
			</PostHeading>
			<ul>
				<li>
					<strong>Company:</strong>
					<em>7/10</em>
				</li>
				<li>
					<strong>Scandals:</strong>
					<em>10/10</em>
				</li>
				<li>
					<strong>Updates:</strong>
					<em>8/10</em>
				</li>
				<li>
					<strong>Control:</strong>
					<em>9/10</em>
				</li>
				<li>
					<strong>Telemetry:</strong>
					<em>10/10</em>
				</li>
				<li>
					<strong>Software:</strong>
					<em>5/10</em>
				</li>
				<li>
					<strong>Security/Privacy:</strong>
					<em>8/10</em>
				</li>
			</ul>
			<p>
				<strong>
					<em>Total</em>:
				</strong>
				<em>57/70</em>
				<strong>81.42%</strong>
			</p>
			<PostHeading level={3} id="ranking">
				Ranking
			</PostHeading>
			<ol>
				<li>
					<strong>Graphene</strong>
				</li>
				<li>Calyx</li>
				<li>Lineage</li>
				<li>iOS</li>
				<li>Google/Stock Android</li>
			</ol>
			<PostHeading level={3} id="opinion">
				Opinion
			</PostHeading>
			<p>
				In my opinion, Graphene is the best custom ROM/OS choice for maintaining
				decent Privacy on your mobile Phone. If you don't wish to install a
				custom ROM, Apple's iOS would be a better option than Google/Stock
				Android.
			</p>
			<p>
				However, installing custom ROMs has become easier, so I believe you can
				manage to do that.
			</p>
			<PostHeading
				level={3}
				id="but-i-think-that-x-is-the-best-and-you-are-wrong"
			>
				But I Think that X is the Best, and You Are Wrong!
			</PostHeading>
			<p>
				I'm glad to hear that! It's essential for you to form your own opinion.
				Perhaps you love iOS/Apple and would never use anything else. That's
				perfectly fine. I don't intend to force you to use anything different or
				change your perspective. This article simply presents my subjective
				opinion and ranking.
			</p>
			<p>
				{
					"If you'd like to discuss your thoughts, feel free to Contact me via my "
				}
				<a
					href="https://codeberg.org/DontBlameMe"
					target="_blank"
					rel="noreferrer"
				>
					links
				</a>
				{"."}
			</p>
			<PostHeading level={3} id="isn-t-this-completely-subjective">
				Isn't This Completely Subjective?
			</PostHeading>
			<p>
				{"Most, but not all of it, definitely "}
				<strong>Y E S</strong>
				{"."}
			</p>
		</Prose>
	);
}

export const sections: Section[] = [
	{ id: "what-is-this-about", text: "What is This About?", level: 2 },
	{ id: "how-does-this-work", text: "How Does This Work?", level: 2 },
	{
		id: "which-systems-will-be-compared",
		text: "Which Systems Will Be Compared?",
		level: 2,
	},
	{ id: "comparing-the-looks", text: "Comparing the Looks", level: 2 },
	{ id: "ios", text: "iOS", level: 3 },
	{ id: "google-stock-android", text: "Google/Stock Android", level: 3 },
	{ id: "lineage", text: "Lineage", level: 3 },
	{ id: "graphene", text: "Graphene", level: 3 },
	{ id: "calyx", text: "Calyx", level: 3 },
	{
		id: "which-company-people-is-the-os-from",
		text: "Which Company/People is the OS From?",
		level: 2,
	},
	{ id: "ios-2", text: "iOS", level: 3 },
	{ id: "google-stock-android-2", text: "Google/Stock Android", level: 3 },
	{ id: "lineage-2", text: "Lineage", level: 3 },
	{ id: "graphene-2", text: "Graphene", level: 3 },
	{ id: "calyx-2", text: "Calyx", level: 3 },
	{ id: "scandals", text: "Scandals", level: 2 },
	{ id: "ios-3", text: "iOS", level: 3 },
	{ id: "google-stock-android-3", text: "Google/Stock Android", level: 3 },
	{ id: "lineage-3", text: "Lineage", level: 3 },
	{ id: "graphene-3", text: "Graphene", level: 3 },
	{ id: "calyx-3", text: "Calyx", level: 3 },
	{ id: "update-schedule", text: "Update Schedule", level: 2 },
	{ id: "ios-4", text: "iOS", level: 3 },
	{ id: "google-stock-android-4", text: "Google/Stock Android", level: 3 },
	{ id: "lineage-4", text: "Lineage", level: 3 },
	{ id: "graphene-4", text: "Graphene", level: 3 },
	{ id: "calyx-4", text: "Calyx", level: 3 },
	{
		id: "control-over-the-os-applications",
		text: "Control over the OS/Applications",
		level: 2,
	},
	{ id: "ios-5", text: "iOS", level: 3 },
	{ id: "google-stock-android-5", text: "Google/Stock Android", level: 3 },
	{ id: "lineage-5", text: "Lineage", level: 3 },
	{ id: "graphene-5", text: "Graphene", level: 3 },
	{ id: "calyx-5", text: "Calyx", level: 3 },
	{ id: "telemetry", text: "Telemetry", level: 2 },
	{ id: "ios-6", text: "iOS", level: 3 },
	{ id: "google-stock-android-6", text: "Google/Stock Android", level: 3 },
	{ id: "lineage-6", text: "Lineage", level: 3 },
	{ id: "graphene-6", text: "Graphene", level: 3 },
	{ id: "calyx-6", text: "Calyx", level: 3 },
	{ id: "software-availability", text: "Software Availability", level: 2 },
	{ id: "ios-7", text: "iOS", level: 3 },
	{ id: "google-stock-android-7", text: "Google/Stock Android", level: 3 },
	{ id: "lineage-7", text: "Lineage", level: 3 },
	{ id: "graphene-7", text: "Graphene", level: 3 },
	{ id: "calyx-7", text: "Calyx", level: 3 },
	{
		id: "focus-on-security-and-privacy",
		text: "Focus on Security and Privacy",
		level: 2,
	},
	{ id: "ios-8", text: "iOS", level: 3 },
	{ id: "google-stock-android-8", text: "Google/Stock Android", level: 3 },
	{ id: "lineage-8", text: "Lineage", level: 3 },
	{ id: "graphene-8", text: "Graphene", level: 3 },
	{ id: "calyx-8", text: "Calyx", level: 3 },
	{ id: "results", text: "Results", level: 2 },
	{ id: "points", text: "Points", level: 3 },
	{ id: "ios-9", text: "iOS", level: 4 },
	{ id: "google-stock-android-9", text: "Google/Stock Android", level: 4 },
	{ id: "lineage-9", text: "Lineage", level: 4 },
	{ id: "graphene-9", text: "Graphene", level: 4 },
	{ id: "calyx-9", text: "Calyx", level: 4 },
	{ id: "ranking", text: "Ranking", level: 3 },
	{ id: "opinion", text: "Opinion", level: 3 },
	{
		id: "but-i-think-that-x-is-the-best-and-you-are-wrong",
		text: "But I Think that X is the Best, and You Are Wrong!",
		level: 3,
	},
	{
		id: "isn-t-this-completely-subjective",
		text: "Isn't This Completely Subjective?",
		level: 3,
	},
];
