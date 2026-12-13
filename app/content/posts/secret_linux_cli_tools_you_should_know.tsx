import { CodeBlock } from "~/components/post/code_block";
import { TableWrap } from "~/components/post/kit";
import { PostHeading, PostImage, Prose } from "~/components/post/prose";
import type { Section } from "~/content/posts";

export default function Post() {
	return (
		<Prose>
			<PostHeading level={2} id="managing-your-trash-efficiently">
				Managing your Trash efficiently
			</PostHeading>
			<PostHeading level={3} id="what-for-what-is-the-tool">
				What / for what is the Tool?
			</PostHeading>
			<p>
				You may know this problem. You want to delete something, but you are not
				sure if you maybe would want to restore it at some point in the future.
				This is exactly what a trash folder is for. But how can we efficiently
				clear, add, restore stuff from that in the CLI?
			</p>
			<p>
				{"This is exactly what "}
				<code>{"trash-cli"}</code>
				{" was designed for. As the name says, it is the "}
				<strong>Trash Bin</strong>
				{
					" (you may already know from a GUI File-Manager) for the CLI. It provides lots of functionality to "
				}
				<strong>manage</strong>
				{" your trash."}
			</p>
			<PostHeading level={3} id="how-to-use-the-tool">
				How to use the Tool
			</PostHeading>
			<p>
				{"To use "}
				<code>{"trash-cli"}</code>
				{", you can use those simple commands:"}
			</p>
			<CodeBlock
				lang="sh"
				code={`
trash <File(s)> # Adds a file to the trash bin.
trash-restore # Starts an interactive "Session" where you can select which file(s) you want restored.
trash-list # Lists out every file you currently have in the trash.
trash-empty # Clears the trash and permanently deletes its contents.
`}
			/>
			<PostHeading level={3} id="tips-and-installation">
				Tips and Installation
			</PostHeading>
			<p>
				{"You can also alias your "}
				<code>{"rm"}</code>
				{" command to "}
				<code>{"trash"}</code>
				{", to always only add files to the trash and not delete them. "}
				<strong>
					Even though this is not recommended, because you may get wrong habits,
					I love this feature.
				</strong>
			</p>
			<p>
				{"Now you maybe want to install "}
				<code>{"trash-cli"}</code>
				{" to give it a try. "}
				<strong>How do you do that, though?</strong>
			</p>
			<p>
				{
					"It is very simple. Here I will tell you the steps of installing, but it may have changed in the future. Because of this, be sure to check out the "
				}
				<a
					href="https://github.com/andreafrancia/trash-cli"
					target="_blank"
					rel="noreferrer"
				>
					Project's Page
				</a>
				{"!"}
			</p>
			<p>
				<strong>Ubuntu / Debian</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo apt install trash-cli
`}
			/>
			<p>
				<strong>Arch</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo pacman -S trash-cli
`}
			/>
			<p>
				<strong>Fedora</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo dnf install trash-cli
`}
			/>
			<p>
				<strong>Python / pipx</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
pipx install trash-cli
pip install trash-cli
`}
			/>
			<p>
				<em>
					For more installation methods, be sure to visit their{" "}
					<a
						href="https://github.com/andreafrancia/trash-cli"
						target="_blank"
						rel="noreferrer"
					>
						GitHub Page!
					</a>
				</em>
			</p>
			<PostHeading level={2} id="improving-the-boring-ls">
				{"Improving the boring "}
				<code>{"ls"}</code>
			</PostHeading>
			<PostHeading level={3} id="what-for-what-is-the-tool-2">
				What / for what is the Tool?
			</PostHeading>
			<p>
				{"You may know this problem. You type in "}
				<code>{"ls"}</code>
				{
					", just to be greeted with a boring and monotone colored prompt. This is especially true, if you have already looked / found some nice looking alternatives for other tools on your system."
				}
			</p>
			<p>
				{
					"This exactly was my problem too. But then I found out about the existence of "
				}
				<a
					href="https://github.com/lsd-rs/lsd"
					target="_blank"
					rel="noreferrer"
				>
					lsd
				</a>
				{". It is like ls, but with colors and symbols. "}
				<strong>
					If you don't want / like any symbols, take a look at{" "}
					<a
						href="https://github.com/ogham/exa"
						target="_blank"
						rel="noreferrer"
					>
						exa
					</a>
				</strong>
			</p>
			<p>
				{"Here you can see an example Picture of how your new "}
				<code>{"lsd"}</code>
				{" would look like:"}
			</p>
			<PostImage
				src="/posts/secret_linux_cli_tools_you_should_know/screen_lsd.png"
				width={812}
				height={188}
				alt={"Picture of LSD Command"}
			/>
			<p>
				{
					"You can't tell me that this doesn't look way better than the default "
				}
				<code>{"ls"}</code>
				{" command."}
			</p>
			<PostHeading level={3} id="how-to-use-the-tool-2">
				How to use the Tool
			</PostHeading>
			<p>
				{"To use the "}
				<code>{"ls"}</code>
				{
					" alternative, you only need to install it and then use the flags you want. It is that simple."
				}
			</p>
			<p>
				<code>{"lsd -lA --group-dirs=first"}</code>
				{" This executes the default "}
				<code>{"lsd"}</code>
				{", but includes the following:"}
			</p>
			<p>
				<strong>-l</strong>
				{" Display extended file metadata as a table"}
			</p>
			<p>
				<strong>-A</strong>
				{" List nearly everything, including hidden directories. But ignore "}
				<code>{"."}</code>
				{" and "}
				<code>{".."}</code>
				{"."}
			</p>
			<p>
				<strong>-group-dirs=first</strong>
				{
					" This sorts the directories to the first lines. This removes the clutter of having some folders between files, just because the name starts with the same letter."
				}
			</p>
			<PostHeading level={3} id="tips-and-installation-2">
				Tips and Installation
			</PostHeading>
			<p>
				{"If you are liking the tool, be sure to alias your "}
				<code>{"ls"}</code>
				{" to your new "}
				<code>{"lsd"}</code>
				{
					" command. This removes the need to type one letter more than needed 😜"
				}
			</p>
			<p>
				To install the Tool, the Developers recommend to use cargo. Other
				Package Managers may have a package too, though.
			</p>
			<p>
				<strong>Cargo</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
cargo install lsd
`}
			/>
			<p>
				<strong>Arch</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo pacman -S lsd
`}
			/>
			<PostHeading level={2} id="switch-directories-much-faster">
				Switch Directories much faster
			</PostHeading>
			<PostHeading level={3} id="what-for-what-is-the-tool-3">
				What / for what is the Tool?
			</PostHeading>
			<p>What do you do when you want to switch to a directory?</p>
			<p>
				{"Most people will do "}
				<code>{"cd directory"}</code>
				{". This is okay, but now imagine the following:"}
			</p>
			<p>
				{"You are in the directory "}
				<code>{"/run/media/user/usb"}</code>
				{". Now you want to go to "}
				<code>{"~/Documents/Development"}</code>
				{". You maybe have already used the power of "}
				<code>{"aliases"}</code>
				{
					" to create an alias which directly jumps you there. But now imagine that this is a directory you maybe visit every month, and you don't want to create an alias. Maybe because you can't remember the name of it anyway (because you use it so rarely)."
				}
			</p>
			<p>
				{"This is where "}
				<a
					href="https://github.com/ajeetdsouza/zoxide"
					target="_blank"
					rel="noreferrer"
				>
					<code>{"zoxide"}</code>
				</a>
				{
					" comes in, and makes your life so much easier. In this case, it would allow you to do the following: "
				}
				<code>{"z Dev"}</code>
				{". Yes, you read that correctly. "}
				<code>{"zoxide"}</code>
				{" remembers "}
				<strong>every directory</strong>
				{" you "}
				<code>{"cd"}</code>
				{
					" into. And then it allows you to jump between them, by just using (a part) of their name."
				}
			</p>
			<p>
				{"This means you can do this as an example: "}
				<code>{"z Down"}</code>
				{
					". And boom. You are in your Down(loads) folder. This is not everything, though."
				}
			</p>
			<PostHeading level={3} id="how-to-use-the-tool-3">
				How to use the Tool
			</PostHeading>
			<p>
				{"It provides so much more. Here is a short text copied from "}
				<a
					href="https://github.com/ajeetdsouza/zoxide"
					target="_blank"
					rel="noreferrer"
				>
					their GitHub site
				</a>
				{":"}
			</p>
			<CodeBlock
				lang="sh"
				code={`
z foo # cd into the highest ranked directory matching foo
z foo bar # cd into the highest ranked directory matching foo and bar
z foo / # cd into a subdirectory starting with foo

z ~/foo # z also works like a regular cd command
z foo/ # cd into relative path
z .. # cd one level up
z - # cd into previous directory
`}
			/>
			<p>This just shows how powerful this tool is.</p>
			<p>
				{"It is like "}
				<code>{"cd"}</code>
				{
					" but so much smarter and made for someone who needs to navigate a lot."
				}
			</p>
			<PostHeading level={3} id="tips-and-installation-3">
				Tips and Installation
			</PostHeading>
			<p>
				{"If you don't want to change your memory to use "}
				<code>{"z"}</code>
				{" instead of "}
				<code>{"cd"}</code>
				{" to move directories, be sure to alias it."}
			</p>
			<p>
				{"If you want to install "}
				<code>{"zoxide"}</code>
				{", you can look below:"}
			</p>
			<p>
				<strong>Ubuntu / Debian</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo apt install zoxide
`}
			/>
			<p>
				<strong>Arch</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo pacman -S zoxide
`}
			/>
			<p>
				<strong>Fedora</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo dnf install zoxide
`}
			/>
			<p>
				{"And so much more. "}
				<em>
					If you didn't find your installation method of choice, be sure to
					check out{" "}
					<a
						href="https://github.com/ajeetdsouza/zoxide"
						target="_blank"
						rel="noreferrer"
					>
						their GitHub!
					</a>
				</em>
			</p>
			<PostHeading level={2} id="improving-the-look-of-cat">
				{"Improving the look of "}
				<code>{"cat"}</code>
			</PostHeading>
			<PostHeading level={3} id="what-for-what-is-the-tool-4">
				What / for what is the Tool?
			</PostHeading>
			<p>
				{"If you often read files using "}
				<code>{"cat"}</code>
				{
					", or just use it in your file manager to preview files, you may be thinking: "
				}
				<em>
					I would love to have some syntax highlighting, line numbers, git
					integration and non-printable characters!
				</em>
			</p>
			<p>
				{"If you ever had this thought, then "}
				<code>{"bat"}</code>
				{' is for you. It\'s "A cat(1) clone with wings".'}
			</p>
			<p>And yes, it is exactly what you think it is.</p>
			<PostHeading level={3} id="how-to-use-the-tool-4">
				How to use the Tool
			</PostHeading>
			<p>
				The usage is really simple. Install, use. That's it. Yes, you can use
				some special flags, but it is definitely not needed for basic usage.
			</p>
			<p>If you were wondering how it looks:</p>
			<p>
				<strong>Syntax Highlighting</strong>
			</p>
			<PostImage
				src="/posts/secret_linux_cli_tools_you_should_know/syntax_highlighting.png"
				width={656}
				height={450}
				alt={"Syntax Highlighting Image"}
			/>
			<p>
				<strong>Git Integration</strong>
			</p>
			<PostImage
				src="/posts/secret_linux_cli_tools_you_should_know/git_integration.png"
				width={656}
				height={327}
				alt={"Git Integration Image"}
			/>
			<p>
				<em>
					Yes, those image were copied from their{" "}
					<a
						href="https://github.com/sharkdp/bat"
						target="_blank"
						rel="noreferrer"
					>
						GitHub Page.
					</a>
				</em>
			</p>
			<PostHeading level={3} id="tips-and-installation-4">
				Tips and Installation
			</PostHeading>
			<p>
				{"The "}
				<code>{"Bat"}</code>
				{
					" Tool is also a really great tool for File-Previewing, as discussed earlier. I use it to preview Files in "
				}
				<a
					href="https://github.com/gokcehan/lf"
					target="_blank"
					rel="noreferrer"
				>
					lf
				</a>
				{"."}
			</p>
			<p>
				{"To install "}
				<code>{"bat"}</code>
				{", use one of the following methods:"}
			</p>
			<p>
				<strong>Ubuntu / Debian</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo apt install bat
`}
			/>
			<p>
				<strong>Arch</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo pacman -S bat
`}
			/>
			<p>
				<strong>Fedora</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo dnf install bat
`}
			/>
			<p>
				<em>
					For more installation methods, be sure to visit their{" "}
					<a
						href="https://github.com/sharkdp/bat"
						target="_blank"
						rel="noreferrer"
					>
						GitHub Page!
					</a>
				</em>
			</p>
			<PostHeading level={2} id="viewing-your-disk-usage">
				Viewing your disk usage
			</PostHeading>
			<PostHeading level={3} id="what-for-what-is-the-tool-5">
				What / for what is the Tool?
			</PostHeading>
			<p>
				{
					'You may think to yourself now: "Why should I install any other CLI Tool to view my disk usage? I already know and use '
				}
				<code>{"df"}</code>
				{'!"'}
			</p>
			<p>
				{"And this is not wrong. If you are fine with something looking "}
				<em>outdated</em>
				{" and "}
				<em>only single colored</em>
				{", I won't tell you to use anything else."}
			</p>
			<p>
				But for me, I love having more color and visual information in my CLI
				journey.
			</p>
			<p>
				{"This is where "}
				<a
					href="https://github.com/muesli/duf"
					target="_blank"
					rel="noreferrer"
				>
					duf
				</a>
				{" comes in, and adds colors, bars, themes and more."}
			</p>
			<p>If you wonder: "How can this look good?", here you go:</p>
			<PostImage
				src="/posts/secret_linux_cli_tools_you_should_know/duf.png"
				width={1122}
				height={726}
				alt={"Image of duf in action"}
			/>
			<PostHeading level={3} id="how-to-use-the-tool-5">
				How to use the Tool
			</PostHeading>
			<p>
				The usage is, once again, really simple. You just need to install it and
				then use it. If you want to, you can use more custom flags. But in my
				opinion, the default usage is more than good enough.
			</p>
			<PostHeading level={3} id="tips-and-installation-5">
				Tips and Installation
			</PostHeading>
			<p>
				{"To install "}
				<code>{"duf"}</code>
				{
					", use one of the following steps. If you want more installation methods, be sure to check out "
				}
				<a
					href="https://github.com/muesli/duf"
					target="_blank"
					rel="noreferrer"
				>
					the developers GitHub.
				</a>
			</p>
			<p>
				<strong>Ubuntu / Debian</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo apt install duf
`}
			/>
			<p>
				<strong>Arch</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo pacman -S duf
`}
			/>
			<p>
				<strong>Fedora</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo dnf install duf
`}
			/>
			<p>
				<em>
					For more installation methods, be sure to visit their{" "}
					<a
						href="https://github.com/muesli/duf"
						target="_blank"
						rel="noreferrer"
					>
						GitHub Page!
					</a>
				</em>
			</p>
			<PostHeading level={2} id="improving-grep">
				{"Improving "}
				<code>{"grep"}</code>
			</PostHeading>
			<PostHeading level={3} id="what-for-what-is-the-tool-6">
				What / for what is the Tool?
			</PostHeading>
			<p>
				{"The Tool I am talking about, is "}
				<code>{"ripgrep"}</code>
				{". It is like "}
				<code>{"grep"}</code>
				{", but with "}
				<a
					href="https://en.wikipedia.org/wiki/Regular_expression"
					target="_blank"
					rel="noreferrer"
				>
					Regular Expression
				</a>
				{
					" support and other Improvements. It also adds line numbers to search results, adds highlighting and so much more."
				}
			</p>
			<p>
				{
					"Its syntax is also simpler, and on top it is faster. Here you can see a small chart of comparisons, I copied from their "
				}
				<a
					href="https://github.com/BurntSushi/ripgrep"
					target="_blank"
					rel="noreferrer"
				>
					GitHub Page
				</a>
			</p>
			<TableWrap label="Benchmark results">
				<table>
					<thead>
						<tr>
							<th scope="col">Tool</th>
							<th scope="col">Command</th>
							<th scope="col">Line Count</th>
							<th scope="col">Time</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td>
								<a
									href="https://github.com/BurntSushi/ripgrep"
									target="_blank"
									rel="noreferrer"
								>
									ripgrep (Unicode)
								</a>
							</td>
							<td>
								<code>{"rg -n -w '[A-Z]+_SUSPEND'"}</code>
							</td>
							<td>452</td>
							<td>
								<strong>0.136s</strong>
							</td>
						</tr>
						<tr>
							<td>
								<a
									href="https://www.kernel.org/pub/software/scm/git/docs/git-grep.html"
									target="_blank"
									rel="noreferrer"
								>
									git grep
								</a>
							</td>
							<td>
								<code>{"git grep -P -n -w '[A-Z]+_SUSPEND'"}</code>
							</td>
							<td>452</td>
							<td>0.348s</td>
						</tr>
						<tr>
							<td>
								<a
									href="https://github.com/Genivia/ugrep"
									target="_blank"
									rel="noreferrer"
								>
									ugrep (Unicode)
								</a>
							</td>
							<td>
								<code>
									{"ugrep -r --ignore-files --no-hidden -I -w '[A-Z]+_SUSPEND'"}
								</code>
							</td>
							<td>452</td>
							<td>0.506s</td>
						</tr>
						<tr>
							<td>
								<a
									href="https://github.com/ggreer/the_silver_searcher"
									target="_blank"
									rel="noreferrer"
								>
									The Silver Searcher
								</a>
							</td>
							<td>
								<code>{"ag -w '[A-Z]+_SUSPEND'"}</code>
							</td>
							<td>452</td>
							<td>0.654s</td>
						</tr>
						<tr>
							<td>
								<a
									href="https://www.kernel.org/pub/software/scm/git/docs/git-grep.html"
									target="_blank"
									rel="noreferrer"
								>
									git grep
								</a>
							</td>
							<td>
								<code>{"LC_ALL=C git grep -E -n -w '[A-Z]+_SUSPEND'"}</code>
							</td>
							<td>452</td>
							<td>1.150s</td>
						</tr>
						<tr>
							<td>
								<a
									href="https://github.com/beyondgrep/ack3"
									target="_blank"
									rel="noreferrer"
								>
									ack
								</a>
							</td>
							<td>
								<code>{"ack -w '[A-Z]+_SUSPEND'"}</code>
							</td>
							<td>452</td>
							<td>4.054s</td>
						</tr>
						<tr>
							<td>
								<a
									href="https://www.kernel.org/pub/software/scm/git/docs/git-grep.html"
									target="_blank"
									rel="noreferrer"
								>
									git grep (Unicode)
								</a>
							</td>
							<td>
								<code>
									{"LC_ALL=en_US.UTF-8 git grep -E -n -w '[A-Z]+_SUSPEND'"}
								</code>
							</td>
							<td>452</td>
							<td>4.205s</td>
						</tr>
					</tbody>
				</table>
			</TableWrap>
			<p>
				{"This just shows how much faster "}
				<code>{"ripgrep"}</code>
				{" is. On top, it also has the better syntax (in my opinion)."}
			</p>
			<p>
				{"All in all, it is a complete replacement to the traditional "}
				<code>{"grep"}</code>
				{" for me."}
			</p>
			<PostHeading level={3} id="how-to-use-the-tool-6">
				How to use the Tool
			</PostHeading>
			<p>After installing the Tool, you can just use it.</p>
			<p>
				{"I will not explain how you format the "}
				<a
					href="https://en.wikipedia.org/wiki/Regular_expression"
					target="_blank"
					rel="noreferrer"
				>
					Regular Expression
				</a>
				{" to use it, though."}
			</p>
			<PostHeading level={3} id="tips-and-installation-6">
				Tips and Installation
			</PostHeading>
			<p>To install the Tool, you can follow one of the following steps:</p>
			<p>
				<strong>Ubuntu / Debian</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo apt install ripgrep
`}
			/>
			<p>
				<strong>Arch</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo pacman -S ripgrep
`}
			/>
			<p>
				<strong>Fedora</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo dnf install ripgrep
`}
			/>
			<PostHeading level={2} id="finding-large-folders">
				Finding large folders
			</PostHeading>
			<PostHeading level={3} id="what-for-what-is-the-tool-7">
				What / for what is the Tool?
			</PostHeading>
			<p>
				Let me ask one question to you: How do you find large folders on your
				system to free up disk space / delete things you don't need anymore?
			</p>
			<p>I think that you will have no answer.</p>
			<p>
				{"This is exactly what "}
				<a
					href="https://dev.yorhel.nl/ncdu/scr"
					target="_blank"
					rel="noreferrer"
				>
					<code>{"ncdu"}</code>
				</a>
				{" was built for."}
			</p>
			<p>
				It's a program, which allows you to view all folders inside the current
				folder you are in. This now sounds like nothing special, but it also
				displays the size of each folder.
			</p>
			<p>
				This now allows you to find your largest folders / disk space wasting
				folders, and delete them.
			</p>
			<p>This is what it looks like:</p>
			<PostImage
				src="/posts/secret_linux_cli_tools_you_should_know/ncdudone.png"
				width={614}
				height={347}
				alt={"Image of ncdu in action"}
			/>
			<p>
				And on top, it also allows you in the GUI to delete folders you no
				longer need.
			</p>
			<p>
				All in all, it is a great utility you should definitely try to use, if
				you know the problem of sometimes not having enough disk space.
			</p>
			<PostHeading level={3} id="how-to-use-the-tool-7">
				How to use the Tool
			</PostHeading>
			<p>
				{"The usage is pretty simple. Navigate using either "}
				<code>{"h j k l"}</code>
				{" or the "}
				<code>{"arrow keys"}</code>
				{"."}
			</p>
			<p>
				{"With the press of "}
				<code>{"d"}</code>
				{", you can delete a folder you no longer need."}
			</p>
			<PostHeading level={3} id="tips-and-installation-7">
				Tips and Installation
			</PostHeading>
			<p>
				{"If you want, you can use "}
				<code>{'ncdu --exclude "*.txt"'}</code>
				{" to exclude a specific file type from "}
				<code>{"ncdu"}</code>
				{"."}
			</p>
			<p>
				{"To Install "}
				<code>{"ncdu"}</code>
				{" you can use one of the following steps:"}
			</p>
			<p>
				<strong>Ubuntu / Debian</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo apt install ncdu
`}
			/>
			<p>
				<strong>Arch Linux</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo pacman -S ncdu
`}
			/>
			<p>
				<strong>Fedora</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo dnf install ncdu
`}
			/>
			<PostHeading level={2} id="unpack-all-kind-of-archives">
				Unpack all kind of archives
			</PostHeading>
			<PostHeading level={3} id="what-for-what-is-the-tool-8">
				What / for what is the Tool?
			</PostHeading>
			<p>
				{
					"This is something which made my life so much easier. You maybe have one Friend, who sends his files packed in "
				}
				<code>{"zip"}</code>
				{" archives. The next one uses "}
				<code>{".tar.gz"}</code>
				{", and another one "}
				<code>{".gz"}</code>
				{"."}
			</p>
			<p>
				This can get annoying really fast. Some people would write a simple
				shell script to handle those cases. This is a good idea, but it quickly
				falls apart.
			</p>
			<p>
				What will you do when you encounter another packaging format? Maybe
				another Windows one? Then someone else uses another format?
			</p>
			<p>
				This is exactly the point I was at, and I thought: "There must be a
				simple solution to that? It can't be that I am the only one with that
				problem?"
			</p>
			<p>
				{"And no, I definitely was not the only one. This is exactly what "}
				<a
					href="https://www.nongnu.org/atool/"
					target="_blank"
					rel="noreferrer"
				>
					<code>{"atool"}</code>
				</a>
				{", with the command "}
				<code>{"aunpack"}</code>
				{", was made for."}
			</p>
			<PostHeading level={3} id="how-to-use-the-tool-8">
				How to use the Tool
			</PostHeading>
			<p>
				<code>{"aunpack"}</code>
				{" allows for one simple format, regardless of the packaging format: "}
				<code>{"aunpack FILE"}</code>
				{". It also provides the command "}
				<code>{"atool"}</code>
				{", which I never used, to be honest."}
			</p>
			<p>
				For me, using a single command to unpack all file formats I encountered
				so far, is more than good enough.
			</p>
			<PostHeading level={3} id="tips-and-installation-8">
				Tips and Installation
			</PostHeading>
			<p>
				{"If you have a hard time remembering "}
				<code>{"aunpack"}</code>
				{", think about aliasing "}
				<code>{"aunpack"}</code>
				{" to "}
				<code>{"extract"}</code>
				{". That is at least what I have done."}
			</p>
			<p>
				{"If you want to install "}
				<a
					href="https://www.nongnu.org/atool/"
					target="_blank"
					rel="noreferrer"
				>
					<code>{"atool"}</code>
				</a>
				{", follow one of those steps:"}
			</p>
			<p>
				<strong>Ubuntu / Debian</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo apt install atool
`}
			/>
			<p>
				<strong>Arch Linux</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo pacman -S atool
`}
			/>
			<p>
				<strong>Fedora</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo dnf install atool
`}
			/>
			<PostHeading level={2} id="timing-application">
				Timing application
			</PostHeading>
			<PostHeading level={3} id="what-for-what-is-the-tool-9">
				What / for what is the Tool?
			</PostHeading>
			<p>
				This one may be pretty niche. I personally love optimizing scripts,
				finding better and faster alternatives etc.
			</p>
			<p>
				{"This is exactly what "}
				<a
					href="https://github.com/sharkdp/hyperfine"
					target="_blank"
					rel="noreferrer"
				>
					hyperfine
				</a>
				{" was made for."}
			</p>
			<p>
				It describes itself as "A command-line benchmarking tool". And this is
				exactly what it is and does.
			</p>
			<p>
				It allows you to run a command multiple times, find the average runtime,
				and so much more.
			</p>
			<p>
				This is a must-have for everyone who loves to optimize their CLI
				workflow.
			</p>
			<p>
				{"As an example here, you can see a benchmark between "}
				<a
					href="https://github.com/sharkdp/fd"
					target="_blank"
					rel="noreferrer"
				>
					fd
				</a>
				{" and "}
				<a
					href="https://www.gnu.org/software/findutils/"
					target="_blank"
					rel="noreferrer"
				>
					find
				</a>
				{":"}
			</p>
			<PostImage
				src="/posts/secret_linux_cli_tools_you_should_know/hyperfine_benchmark.png"
				width={754}
				height={276}
				alt={"Screenshot of the hyperfine command benchmarking fd against find"}
			/>
			<PostHeading level={3} id="how-to-use-the-tool-9">
				How to use the Tool
			</PostHeading>
			<p>
				{"To use "}
				<code>{"hyperfine"}</code>
				{", you just need to do the following: "}
				<code>{"hyperfine COMMAND"}</code>
				{"."}
			</p>
			<p>
				{
					"This is the basic usage I use the most. If you want to learn more and dive deeper into the usage of "
				}
				<code>{"hyperfine"}</code>
				{", be sure to check out "}
				<a
					href="https://github.com/sharkdp/hyperfine"
					target="_blank"
					rel="noreferrer"
				>
					their GitHub!
				</a>
			</p>
			<PostHeading level={3} id="tips-and-installation-9">
				Tips and Installation
			</PostHeading>
			<p>
				{"To install "}
				<code>{"hyperfine"}</code>
				{", please follow one of the following steps:"}
			</p>
			<p>
				<strong>Ubuntu / Debian</strong>
			</p>
			<p>
				{"Download the appropriate "}
				<code>{".deb"}</code>
				{" package from the "}
				<a
					href="https://github.com/sharkdp/hyperfine/releases"
					target="_blank"
					rel="noreferrer"
				>
					Release page
				</a>
				{" and install it via "}
				<code>{"dpkg"}</code>
				{":"}
			</p>
			<CodeBlock
				lang="sh"
				code={`
wget https://github.com/sharkdp/hyperfine/releases/download/v1.16.1/hyperfine_1.16.1_amd64.deb
sudo dpkg -i hyperfine_1.16.1_amd64.deb
`}
			/>
			<p>
				<strong>Arch Linux</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo pacman -S hyperfine
`}
			/>
			<p>
				<strong>Fedora</strong>
			</p>
			<CodeBlock
				lang="sh"
				code={`
sudo dnf install hyperfine
`}
			/>
			<PostHeading level={2} id="standardize-your-git-commit-messages">
				{"Standardize your "}
				<code>{"git"}</code>
				{" commit messages"}
			</PostHeading>
			<PostHeading level={3} id="what-for-what-is-the-tool-10">
				What / for what is the Tool?
			</PostHeading>
			<p>This one is for every developer (or person that uses git).</p>
			<p>
				{
					"You may know the problem: You have changed something and now want to find out where / who changed something in your "
				}
				<code>{"git"}</code>
				{
					" repository. Then you need to look through many commits, with maybe useless titles, and find the one you were looking for."
				}
			</p>
			<p>
				{"This is what "}
				<a href="https://cz-git.qbb.sh" target="_blank" rel="noreferrer">
					<code>{"czg"}</code>
				</a>
				{
					" is preventing. It is standardizing all your commits, by letting you choose which type of change you made, which issues you resolved, and more once you commit."
				}
			</p>
			<p>
				This prevents the issue where you won't find what you were looking for.
				Why? Let's say you are looking who and where the Feature XY was
				implemented. Now you can search for every git commit, including feat:
				(Short for feature) and XY.
			</p>
			<p>
				This is really awesome because you can now group your commits and search
				for specific categories of titles.
			</p>
			<p>
				On top, your description of the commit is also standardized. Even your
				issue-closing in the commit now looks the same across the board.
			</p>
			<p>I think, I don't need you to tell you why this is awesome?</p>
			<p>
				{"They also implemented "}
				<code>{"ai"}</code>
				{
					" support using OpenAI. This is something which is a big downgrade for me, but maybe you will love that feature :)"
				}
			</p>
			<PostHeading level={3} id="how-to-use-the-tool-10">
				How to use the Tool
			</PostHeading>
			<p>
				{"To use it, you simply need to be in a "}
				<code>{"git"}</code>
				{" directory, and then run "}
				<code>{"czg"}</code>
				{
					". If you have already added some files to commit, you will get a dialog which will look something like this:"
				}
			</p>
			<PostImage
				src="/posts/secret_linux_cli_tools_you_should_know/czg_in_use.gif"
				width={2146}
				height={824}
				alt={"Video of czg in use"}
			/>
			<p>
				After choosing everything and entering your description, you are ready
				to push your new change.
			</p>
			<p>{"And that's it. Isn't that awesome?"}</p>
			<PostHeading level={3} id="tips-and-installation-10">
				Tips and Installation
			</PostHeading>
			<p>
				{"If you want to sign your commits using a "}
				<code>{"GPG"}</code>
				{" key, you can simply run "}
				<code>{"czg gpg"}</code>
				{". It will then use your default "}
				<code>{"GPG"}</code>
				{" key to sign the commit."}
			</p>
			<p>
				{"To install "}
				<code>{"czg"}</code>
				{", please follow one of those steps:"}
			</p>
			<CodeBlock
				lang="sh"
				code={`
npm install -g czg
`}
			/>
			<CodeBlock
				lang="sh"
				code={`
brew install czg
`}
			/>
		</Prose>
	);
}

export const sections: Section[] = [
	{
		id: "managing-your-trash-efficiently",
		text: "Managing your Trash efficiently",
		level: 2,
	},
	{
		id: "what-for-what-is-the-tool",
		text: "What / for what is the Tool?",
		level: 3,
	},
	{ id: "how-to-use-the-tool", text: "How to use the Tool", level: 3 },
	{ id: "tips-and-installation", text: "Tips and Installation", level: 3 },
	{ id: "improving-the-boring-ls", text: "Improving the boring ls", level: 2 },
	{
		id: "what-for-what-is-the-tool-2",
		text: "What / for what is the Tool?",
		level: 3,
	},
	{ id: "how-to-use-the-tool-2", text: "How to use the Tool", level: 3 },
	{ id: "tips-and-installation-2", text: "Tips and Installation", level: 3 },
	{
		id: "switch-directories-much-faster",
		text: "Switch Directories much faster",
		level: 2,
	},
	{
		id: "what-for-what-is-the-tool-3",
		text: "What / for what is the Tool?",
		level: 3,
	},
	{ id: "how-to-use-the-tool-3", text: "How to use the Tool", level: 3 },
	{ id: "tips-and-installation-3", text: "Tips and Installation", level: 3 },
	{
		id: "improving-the-look-of-cat",
		text: "Improving the look of cat",
		level: 2,
	},
	{
		id: "what-for-what-is-the-tool-4",
		text: "What / for what is the Tool?",
		level: 3,
	},
	{ id: "how-to-use-the-tool-4", text: "How to use the Tool", level: 3 },
	{ id: "tips-and-installation-4", text: "Tips and Installation", level: 3 },
	{ id: "viewing-your-disk-usage", text: "Viewing your disk usage", level: 2 },
	{
		id: "what-for-what-is-the-tool-5",
		text: "What / for what is the Tool?",
		level: 3,
	},
	{ id: "how-to-use-the-tool-5", text: "How to use the Tool", level: 3 },
	{ id: "tips-and-installation-5", text: "Tips and Installation", level: 3 },
	{ id: "improving-grep", text: "Improving grep", level: 2 },
	{
		id: "what-for-what-is-the-tool-6",
		text: "What / for what is the Tool?",
		level: 3,
	},
	{ id: "how-to-use-the-tool-6", text: "How to use the Tool", level: 3 },
	{ id: "tips-and-installation-6", text: "Tips and Installation", level: 3 },
	{ id: "finding-large-folders", text: "Finding large folders", level: 2 },
	{
		id: "what-for-what-is-the-tool-7",
		text: "What / for what is the Tool?",
		level: 3,
	},
	{ id: "how-to-use-the-tool-7", text: "How to use the Tool", level: 3 },
	{ id: "tips-and-installation-7", text: "Tips and Installation", level: 3 },
	{
		id: "unpack-all-kind-of-archives",
		text: "Unpack all kind of archives",
		level: 2,
	},
	{
		id: "what-for-what-is-the-tool-8",
		text: "What / for what is the Tool?",
		level: 3,
	},
	{ id: "how-to-use-the-tool-8", text: "How to use the Tool", level: 3 },
	{ id: "tips-and-installation-8", text: "Tips and Installation", level: 3 },
	{ id: "timing-application", text: "Timing application", level: 2 },
	{
		id: "what-for-what-is-the-tool-9",
		text: "What / for what is the Tool?",
		level: 3,
	},
	{ id: "how-to-use-the-tool-9", text: "How to use the Tool", level: 3 },
	{ id: "tips-and-installation-9", text: "Tips and Installation", level: 3 },
	{
		id: "standardize-your-git-commit-messages",
		text: "Standardize your git commit messages",
		level: 2,
	},
	{
		id: "what-for-what-is-the-tool-10",
		text: "What / for what is the Tool?",
		level: 3,
	},
	{ id: "how-to-use-the-tool-10", text: "How to use the Tool", level: 3 },
	{ id: "tips-and-installation-10", text: "Tips and Installation", level: 3 },
];
