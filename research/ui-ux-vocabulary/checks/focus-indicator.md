# Fact check: focus-indicator (checked 2026-12-31)

Source ids below are the old ones; "new" marks ids in the edited entry.

| claim | source | verdict | note |
|---|---|---|---|
| 2.4.7 Level AA, visible indicator in at least one mode | s1 | supported | |
| Text fields "still need the ring" beyond the caret | s1 | corrected | The page's own example counts the insertion bar or selected text as the visible indicator |
| 2.4.7 not for mouse-only widgets | s1 | removed | Misleading: a mouse-only control is a keyboard access failure |
| 1.4.11 AA, 3:1 against adjacent colours; unmodified default exempt | s3 | supported | `meaning` now says "author-styled" |
| 2.4.13 is AAA | s2 | supported | |
| 2.4.13 area of 2px perimeter; 3:1 between same pixels focused/unfocused | s2 | corrected | "same pixels" wording and exceptions added |
| Solid 2px outline meets size; offset effect "not said" | s2 | corrected | Page covers it: offset optional, inset must be thicker than 2px |
| 2.4.11 AA, not entirely hidden by author content; enhanced is AAA | s4 | supported | |
| 2.4.11 and 2.4.13 new in WCAG 2.2 | w3.org/WAI/standards-guidelines/wcag/new-in-22/ | supported | Not stated in entry; checked only |
| :focus-visible heuristics, Baseline March 2022 | s5 | supported | Added: text fields do show it after click |
| outline-offset gap and negative values | s6 (MDN) | removed | True, but source cut |
| Forced colors sets box-shadow to none | s7, s9 | supported | Now cited to Tetralogical (new s6) |
| Outline-color overridden; transparent outline trick | s7, s9, s10 | removed | Supported by MDN and Edge blog; cut with sources. s10 (Smashing) did not clearly recommend the trick |
| forced-color-adjust "design decision" opinion | s8 | removed | Source says nothing of the sort |
| Outline follows border-radius (Smashing) | s10 | removed | In source (2022), not needed |
| Double ring white and black; fallback | s11 | supported | New s6 |
| W3C technique is white and black | s1 | corrected | s1 only names a two-colour indicator |
| GOV.UK: yellow background with thick black border on links | s12 | removed | Wrong: links get a black bottom border. Source cut |
| GOV.UK "trades aesthetics for contrast" | s12 | removed | Not in source |
| macOS highlight customisable | s13 | removed | Supported; source cut |
| Android widgets focusable, change appearance | s14 | supported | New s9 |
| Android custom views need own focus drawing | none | removed | Wrong as stated: View has a default focus highlight since API 26 (developer.android.com/reference/android/view/View) |
| Windows contrast themes; no verified focus-visual source | s15 | corrected | Microsoft Visual feedback page documents 2px + 1px focus visuals (new s10) |
| iOS Tab/arrow behaviour from forum | s16 | removed | Replaced by HIG: iPadOS focus system, not supported in iOS (new s7) |
| Full Keyboard Access on iPhone | s17 | corrected | Now cited to HIG Keyboards (new s8) |
| ring clipped by overflow is checked by 2.4.11 | s4 | corrected | 2.4.11 is about the component being hidden |
| iPhone highlight appearance | none | not checkable | No Apple developer source found |
| Caret/ring "easier to spot" and overflow clipping | none | not checkable | Marked (no source) |

Also: not_this/related ids all exist in data/terms.json. agent_prompt now has concrete colours and no longer says a forced-colors query is needed for a real outline. Stiff Indonesian phrases replaced ("kepencet tapi gak keliatan" was about press feedback).

## Remaining doubts

- Indonesian phrases are model judgment, not verified against real searches.
- The prompt's #1a1a1a outline plus #fff box-shadow recipe is my recommendation, not copied from a source; test it in a browser.
- Android Compose and custom-view behaviour not covered.
- Forced-colors support now rests on a 2023 practitioner post; MDN agrees but was cut for the source limit.
- WPF/WinForms not checked.
- WebFetch summaries of W3C and MDN pages may be stored copies, and long MDN pages were read only to 100k characters.
