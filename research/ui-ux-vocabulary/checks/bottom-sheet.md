# Fact check: bottom-sheet (2026-12-31)

Sources are the ids in the edited entry. Verdicts apply to the original claims, then to what was added.

| claim | source | verdict | note |
|---|---|---|---|
| Alias "detent" | s3 | removed | A detent is a resting height, not another name. data/terms.json still lists it. |
| Keyboard path is a single-pointer alternative under WCAG 2.5.7 | s2 | corrected | The page says keyboard access is judged separately and does not satisfy it. |
| Exception: browser-owned scrolling; essential drag | s2 | supported | Wording widened to unmodified user-agent behaviour. |
| Tapping a grabber may not alone meet 2.5.7 | s2 | corrected | Now: every drag action needs a tap or click alternative. |
| Focus in, Tab contained, Escape, focus return | s1, s6 | corrected | s1 supports all; MDN says nothing on return or trapping. |
| showModal makes page inert; dialog builds sheet | s6 | supported | Added show() and closedby. |
| No native bottom sheet element; custom CSS/JS | none | not checkable | Marked (no source) for the CSS/JS part. |
| closedby="any" closes on outside click; Safari 27.3+ | s6, s14 | supported (added) | s14 is a summary by the fetch model. |
| iOS sheet modal or non-modal; grabber, VoiceOver | s3 | supported | |
| Detents: large full, medium "about half the screen" | s3 | corrected | Half of the fully expanded height, not of the screen. |
| iPadOS page/form sheets are centred | s3 | supported (added) | |
| ModalBottomSheet is removed from composition when hidden | s8 | corrected | Not automatic: the developer must remove it. Worst Android error. |
| Standard sheet APIs not confirmed | s12 | corrected | BottomSheetScaffold. |
| skipPartiallyExpanded, default drag handle, Back/scrim dismiss | s10-s13 | supported (added) | Read with curl. The reference example now uses enabledValues; the guide still uses skipPartiallyExpanded. |
| 640dp max width, 48dp handle target, Views classes | s15 | supported (added) | Via WebFetch summary. |
| macOS sheet always modal, dims parent; panel advice | s3 | supported | Clarified it is not a bottom sheet. |
| Popovers detach into panels on macOS | s4 | removed | True but irrelevant. |
| No desktop bottom sheet pattern | none | not checkable | |
| Secondary content on touch device | s3, s8 | corrected | Neither says this; now s9. |
| Peek and full view | s3 | supported | |
| Modal sheet must be finished or dismissed | s1, s9 | supported | |
| Critical decision: use modal dialog | s1, s7 | not checkable | Neither says it; marked (no source). |
| Apple prefers action sheet over bottom sheet for short choices | s5 | corrected | s5 compares with alerts and menus only. |
| Long list/navigation: use side sheet or drawer | s7, s11 | corrected | s7 supports only that drawer menus sit in side sheets. Material suggests modal bottom sheets for long action lists. |
| Warning or yes/no: popover wrong, use alert | s4, s5 | removed | s4 is about popovers only; not evidence about sheets. |
| Grabber, two heights, swipe, unsaved confirm, Done+Cancel, one sheet | s3 | supported | |
| "Thumb-reachable actions" | s2, s3 | removed | Neither says it. |
| Heights add testing; sheet can cover needed content | s3 | removed | Not in s3. |
| Modal simpler for focus; non-modal focus can leave | s1, s6, s3 | corrected | Focus order note marked (no source). |
| Notes non-modal formatting sheet | s3 | supported | |
| Mail action sheet as an example | s5 | removed | Not a bottom sheet example. Replaced with share and compose sheets [s3]. |
| Compose documents ModalBottomSheet | s8 | removed | Redundant with platforms. |
| NN/g: side sheet also called drawer or flyout; popover naming | s7 | supported | Disagreement bullet on names dropped. |
| No disagreement on drag handle | s3, s9 | corrected | NN/g questions reliance on handle and swipe. |
| NN/g: when to use, not for lengthy content, Back, stacking, Close | s9 | supported (added) | WebFetch gave short quotes and summaries, not full paragraphs. |
| agent_prompt 50dvh, 90dvh, scrim 0.32 | none | not checkable | Our suggestion. |
| not_this/related ids | data/terms.json | supported | All exist (scripted check). |
| Indonesian phrases | none | not checkable | Rewritten; invented "sheet bawah mantul-mantul" removed. |

## Remaining doubts

- Material 3 design guidance (m3.material.io) was not read.
- WebFetch output is a small model's summary for W3C, MDN, NN/g, caniuse and GitHub.
- 15 sources exceeds the protocol's suggested 5 to 10.
- Indonesian phrases, including "kayak di gojek", need a native user's check.
- The side-sheet and modal-dialog pick lines are editorial judgment.
