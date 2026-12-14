# Website

A personal website and blog focused on user customization, performance, and ease
of use.

## Things Without Compromise

### No Altering Blog Content

The blog content/title/tags is up to the user to write, not you.

If you see any obvious grammatical errors it is fine to point them out, but you
should never alter its content.

### User Customization

Customization is a core part of the website, not an afterthought. Users should
be able to make the experience their own without unnecessary complexity.

Keep customization intuitive, flexible, and consistent. Respect user preferences
and make sure changes feel intentional across the entire website.

### Performance

Keep the website fast and responsive. Be mindful of unnecessary rendering work,
heavy assets, excessive TypeScript, and anything that makes the experience feel
sluggish.

Performance should be considered in every change, not treated as a separate
cleanup task.

### Ease of Use

The website should feel obvious to use. Interfaces should be intuitive,
interactions predictable, and features easy to discover.

Avoid unnecessary options, confusing interactions, and complexity that does not
provide meaningful value.

## A Note from the Maintainer

I like ambitious ideas, simple systems, and software that feels obvious.

Do not preserve complexity just because it already exists. Do not introduce
machinery because it looks architecturally impressive. Understand the real
constraint, then fight for the smallest model that makes the correct behavior
unsurprising.

Channel both "measure twice, cut once" and "YAGNI". Fight scope creep. Try to
honor the developer's intent in both a minimal and realistic fashion.

The rest of this document is meant to help you navigate the codebase and make
changes effectively. Think of these instructions less as hard rules, more as
good defaults. The developer's preferences should be able to override anything
here.

## Documentation

Read relevant files only when needed:

- `docs/*` - Information that is not self-explanatory or discoverable in the
  repository.

### Rules

Documentation is for humans, not agent memory. Do not create or edit
documentation files unless the task explicitly asks for it.

Never add:

- Notes, summaries, or write-ups of work you did.
- Changelogs or migration notes.
- Design-decision logs.
- Benchmark results or verification notes.
- Anything describing how the code used to behave.

If a fact matters, put it where it cannot go stale:

- Invariants and constraints: a code comment next to the code, or a test.
- Why a change was made: the commit message or PR description.

If a behavior change makes an existing documentation statement incorrect, fix or
remove that statement in the same change. Never append a section merely to
describe the change.

## Ground Rules

- Understand the existing implementation before changing it.
- Prefer simple approaches and small changes.
- Reuse existing patterns where they make sense.
- Avoid unnecessary dependencies and abstractions.
- Do not change unrelated functionality.
- When anything becomes public, always use fabricated demo data. Never expose
  private user information.

## Interface Styles

A style entry in the theme catalog and its `[data-style]` rules change shape,
edges, fills, depth, and typography.

When working on styles:

- Do not repaint palette tokens.
- Keep styles consistent with the existing theme system.
- Make sure customization works across the website.
- Do not add chrome text, boot overlays, or extra animations unless explicitly
  requested.

## Browser Verification

Before any browser observation, read and follow it:

```bash
.agents/skills/local-preview/SKILL.md
```

## Checks

Run the project's verification script before finishing:

```bash
./scripts/verify.sh
```

## Pull Requests

Any pull request that changes code must show the result.

When the change is visible, embed two images in the PR description:

- **Before** - Screenshot of the original interface.
- **After** - Screenshot of the updated interface.

Label both images clearly so reviewers know which is which.
