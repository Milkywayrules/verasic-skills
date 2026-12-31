# Wave 1 review

## Search rounds

"Terms" counts each term once, under the earliest kind of source that names it. Rounds 1 to 8 ran partly side by side, so this shows what each kind of source contributes, not a strict order in time. Terms were chosen by judgment from what the sources list. They are not a full copy of any source.

| Round | Kind of source | Terms |
| --- | --- | ---: |
| 1 | Job roles and disciplines (NN/g, UXmatters, Cisco) | 5 |
| 2 | Component catalogues and design systems (Component Gallery, ARIA patterns, shadcn/ui, Fluent, Carbon, GOV.UK, Storybook) | 48 |
| 3 | Platform guidelines (Apple, Android, Material, Windows) | 63 |
| 4 | Standards (WCAG, design tokens, Web Vitals, localization) | 25 |
| 5 | Practitioners' writing and principles | 147 |
| 6 | Motion vocabularies and web craft guides | 86 |
| 7 | Existing interface dictionaries and style catalogues | 51 |
| 8 | Conference programmes (Config, WebExpo, UX Connect) | 0 |
| – | Single lookups, to open a source for terms I already had | 33 |
| 9 | Pattern books and libraries (Tidwell, UI Patterns) | 21 |
| 10 | Collaboration products, an encyclopedia, a survey of AI interfaces | 7 |
| 11 | Job ads for design engineers | 0 |
| 12 | Forum questions of the "what is this called?" kind | 0 |
| 13 | More design systems (Ant Design, Primer, Atlassian) | 2 |
| 14 | Book contents (Refactoring UI, Designing Interface Animation, Inclusive Components) and Mobbin | 0 |
| 15 | Talks and specifications (Apple's fluid interfaces talk, axe-con, Open UI) | 1 |
| 16 | Trend reports for 2027 | 2 |
| 17 | Course outlines | 0 |
| – | No source opened yet (marked in the list) | 3 |

Round 13 also exposed one term that round 2 already contained and I had missed: success state.

**Is it complete?** Rounds 11 and 12 met the stopping rule, but they were thin: three readable job ads and three readable forum threads. So I ran five more. They added six terms, counting success state, and none is high priority. The list is close to complete for common work. It is probably still missing some specialist terms, which wave 2 researchers will report.

## Areas found beside the known ones

Interaction and gestures, layout, colour, typography, UX patterns, loading and performance, information architecture, content design, internationalization, psychology and usability, deceptive patterns, design systems, collaboration, data visualization, AI interfaces, and UX research.

## Recommended cuts: 20 terms

- **UX research and measurement (13 terms).** These are ways of working, not things you see in an interface. Nobody describes a diary study as "that thing that bounces". They would fit a separate skill better.
- **Golden ratio.** Popular, but weak evidence that it improves interfaces.
- **Fold into a neighbouring entry (6 terms).** Secondary action, staging and exaggeration into choreography; emphasized easing into easing; stroke weight into icon style; loading delay into spinner.

This leaves 474 terms.

## Additions already made

Six areas the brief did not name but the main use case needs: deceptive patterns, AI interfaces, collaboration, internationalization, data visualization, and loading and performance.

## Left out, and why

- **Terms everyone already knows:** button, link, image, form, footer, video, text field, label.
- **Tools and products:** Figma, Storybook, Rive, Lottie, GSAP.
- **Code-only terms:** portal, render prop, provider, CSS modules, will-change.
- **Process and management:** design sprint, DesignOps, agile UX, stakeholder map, service design methods.
- **Laws and conformance paperwork:** ADA, EN 301 549, VPAT. WCAG levels stay.
- **Platform features outside the scope:** watch faces, visionOS ornaments, TV top shelf, CarPlay, game controls.
- **About 85 niche visual styles** from daisyUI's list of 101, such as cottagecore and dieselpunk. The common ones stay.
- **Obsolete patterns:** tag cloud, cover flow, captcha as a pattern.
- **Very specific chart types:** chord diagram, hexbin map, cartogram.

## Terms I'm unsure about

- **Golden ratio.** Often taught, but its effect on interface quality is disputed.
- **60-30-10 rule.** A rule of thumb borrowed from interior design, not a standard.
- **APCA.** Not part of WCAG 2.2; its future status is unsettled.
- **Agent experience.** New term, still settling.
- **Generative UI.** New term with several competing definitions.
- **Intent preview.** Named by one author; professionals also say plan or plan preview.
- **Autonomy level.** Named by one author as "autonomy dial".
- **Comparison view.** No source opened that uses this name for the pattern.
- **Type pairing.** Widely used, but the source opened did not define it.
- **Component anatomy.** Widely used, but the source opened did not define it.
- **No-results state.** The source lists the state as "none"; other names vary.
- **Gamification.** The source lists its parts (streaks, badges, leaderboards), not this name.
- **Dynamic color.** Android-only name.
- **Liquid Glass.** Apple-only name, and still changing.

## Problems with the plan

1. **The list does not fit the 300-agent limit.** At one agent per term, 474 terms need about 690 agents: 474 researchers, about 150 checks, 20 for the search test, and about 45 retries (a guess of roughly 10%). Giving each agent three related terms needs about 250: 158 researchers, 50 checkers, 20 for the test and 20 retries. It should also make "how to choose between them" better, because one agent sees all three. The risk is thinner entries, which the pilot can test.
2. **Similar tools already exist.** [Name That UI](https://namethatui.com/) turns a plain description into a name and lists 106 terms. [UI Terms](https://uiterms.com/) has 91 terms with live demos. Emil Kowalski's [animation vocabulary](https://mcpservers.org/agent-skills/emilkowalski/animation-vocabulary) is an agent skill that does the same lookup for 92 motion terms. What I did not see in them is Indonesian search, trade-offs, platform differences, or a source for each claim. Those are the reasons to build this one, so they deserve the most effort.
3. **Some sources only prove that a term is used.** 56 terms currently rest on other people's agent skills, and many more on catalogues. That is enough for wave 1. Wave 2 must replace them with primary sources.
4. **Pages were read through a fetch tool that summarizes them, sometimes from a stored copy.** That is fine for collecting names. It is weaker for checking whether a source supports an exact claim, which is the checkers' job. Direct downloads of most sites are blocked in this environment. Allowing the main documentation sites would help.
5. **A demo for every term is the largest part of the work.** Starting with the 140 high-priority terms would make the playground useful much earlier.
