---
id: bottom-sheet
term: Bottom sheet
aliases: [sheet, half sheet]
category: Components
subcategory: Overlays
meaning: A panel that slides up from the bottom edge of the screen and holds secondary content or actions. It can rest at more than one height, and it can be modal (blocks the page behind it) or non-modal (the page stays usable).
search_en: [panel that slides up from bottom, menu from bottom of phone, drawer from bottom, half screen popup, card that slides up, pull up panel, sheet that you drag up, expandable bottom panel, modal from bottom mobile, panel you can drag to resize, swipe down to close panel, bottom popup mobile]
search_id: [menu yang muncul dari bawah, popup dari bawah di hp, pop up setengah layar, panel yang bisa ditarik ke atas, geser ke atas buat lihat detail, geser ke bawah buat nutup, kok gak bisa digeser ke bawah buat nutup, yang nongol dari bawah cuma setengah layar, kotak yang naik dari bawah, menu bawah yang bisa ditarik, popup bawah kayak di gojek]
not_this:
  - id: modal-dialog
    pick: Use a modal dialog for a centred prompt that must be answered now. Use a bottom sheet for secondary content or actions anchored to the bottom edge, mainly on phones.
  - id: side-sheet
    pick: Use a side sheet when the panel should slide in from the left or right edge, for example a navigation menu. Use a bottom sheet when it should rise from the bottom.
  - id: popover
    pick: Use a popover for a small box that points at the control that opened it, mainly on wide screens. A bottom sheet is anchored to the screen edge, not to the control.
  - id: action-sheet
    pick: Use an action sheet (iOS term) for a few choices about an action the user just started. Use a bottom sheet when the panel holds richer content, forms or several heights.
related: [side-sheet, modal-dialog, non-modal-dialog, popover, action-sheet, scrim, focus-trap, navigation-drawer, share-sheet]
agent_prompt: Build a modal bottom sheet (max width 640px, centred on wide screens) with two resting heights, about 50dvh and 90dvh, a scrim of rgba(0,0,0,0.32), and a drag handle in a 48x48px hit area that also toggles the height on tap or Enter. Include a visible Close button, close on Escape, scrim tap and swipe down (confirm first if there are unsaved changes), move focus into the sheet on open, keep Tab inside it, and return focus to the trigger on close.
platforms:
  web: >-
    HTML has the dialog element but no bottom sheet variant. showModal() gives the modal form, makes the rest of the page inert and closes on Escape; show() gives the non-modal form [s6]. Bottom positioning, height states and drag are your own CSS and JavaScript (no source). closedby="any" adds closing on an outside click [s6]; Safari supports it from 27.3 (checked 2026-12-31) [s14].
  ios: >-
    Called a sheet. On iOS and iPadOS it can be modal or non-modal [s3]. Resting heights are called detents: large is the fully expanded height, medium is about half of that, and custom values are possible [s3]. A grabber shows that the sheet resizes, can be tapped to cycle detents and works with VoiceOver [s3]. On iPadOS Apple prefers page or form sheets, which are centred rather than bottom-anchored [s3].
  android: >-
    Called a bottom sheet. In Jetpack Compose, ModalBottomSheet is the modal form [s8][s11] and BottomSheetScaffold the standard (non-modal) form, with a peek height [s12]. Both show a drag handle by default [s11][s12]. To open partially, the guide sets skipPartiallyExpanded to false; true opens full screen [s10]. After hiding a modal sheet from code, you must remove it from composition yourself [s8]. Back press and scrim tap dismiss it by default [s13]. In Android Views, use BottomSheetBehavior or BottomSheetDialog; the max width defaults to 640dp [s15]. API details checked 2026-12-31.
  desktop: >-
    Not a usual desktop pattern (no source). A macOS sheet is a different thing: a card floating on its parent window, always modal, with the parent dimmed [s3]. Apple recommends a panel instead when people repeatedly enter input and watch results [s3].
confidence: medium
checked: 2026-12-31
sources:
  - id: s1
    title: "Dialog (Modal) Pattern"
    authors: []
    publisher: "W3C Web Accessibility Initiative"
    site: "ARIA Authoring Practices Guide"
    type: official documentation
    published: null
    updated: null
    version: null
    accessed: "2026-12-31"
    url: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
    supports: "Focus on open and close, Tab containment, Escape, close button, inert background, modal versus non-modal"
  - id: s2
    title: "Understanding Success Criterion 2.5.7: Dragging Movements"
    authors: []
    publisher: "W3C Web Accessibility Initiative"
    site: "WCAG 2.2 Understanding Docs"
    type: official documentation
    published: null
    updated: "2026-08-10"
    version: "WCAG 2.2"
    accessed: "2026-12-31"
    url: https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html
    supports: "Single-pointer alternative to drag, why a keyboard path alone does not count, exceptions"
  - id: s3
    title: "Sheets"
    authors: []
    publisher: "Apple"
    site: "Human Interface Guidelines"
    type: official documentation
    published: null
    updated: "2026-03-24"
    version: null
    accessed: "2026-12-31"
    url: https://developer.apple.com/design/human-interface-guidelines/sheets
    supports: "Modal and non-modal sheets, detents, grabber, swipe to dismiss, Cancel and Done, one sheet at a time, iPadOS and macOS guidance"
  - id: s4
    title: "Popovers"
    authors: []
    publisher: "Apple"
    site: "Human Interface Guidelines"
    type: official documentation
    published: null
    updated: null
    version: null
    accessed: "2026-12-31"
    url: https://developer.apple.com/design/human-interface-guidelines/popovers
    supports: "Popover arrow pointing at its source, avoiding popovers in compact views"
  - id: s5
    title: "Action sheets"
    authors: []
    publisher: "Apple"
    site: "Human Interface Guidelines"
    type: official documentation
    published: null
    updated: null
    version: null
    accessed: "2026-12-31"
    url: https://developer.apple.com/design/human-interface-guidelines/action-sheets
    supports: "Action sheet definition, difference from alerts"
  - id: s6
    title: "<dialog> HTML dialog element"
    authors: []
    publisher: "Mozilla"
    site: "MDN Web Docs"
    type: official documentation
    published: null
    updated: "2026-11-10"
    version: null
    accessed: "2026-12-31"
    url: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
    supports: "showModal versus show, inert page, Escape, closedby, initial focus"
  - id: s7
    title: "User-Interface Elements: Glossary"
    authors: ["Raluca Budiu", "Kara Rivenbark"]
    publisher: "Nielsen Norman Group"
    site: "Nielsen Norman Group (nngroup.com)"
    type: article
    published: "2025-02-28"
    updated: null
    version: null
    accessed: "2026-12-31"
    url: https://www.nngroup.com/articles/ui-elements-glossary/
    supports: "Side sheet definition and its other names, drawer menu, popup and popover naming"
  - id: s8
    title: "Bottom sheets"
    authors: []
    publisher: "Google"
    site: "Android Developers"
    type: official documentation
    published: null
    updated: "2026-12-24"
    version: null
    accessed: "2026-12-31"
    url: https://developer.android.com/develop/ui/compose/components/bottom-sheets
    supports: "ModalBottomSheet use, sheet state, show and hide, removing it from composition"
  - id: s9
    title: "Bottom Sheets: Definition and UX Guidelines"
    authors: ["Page Laubheimer"]
    publisher: "Nielsen Norman Group"
    site: "Nielsen Norman Group (nngroup.com)"
    type: article
    published: "2023-06-11"
    updated: null
    version: null
    accessed: "2026-12-31"
    url: https://www.nngroup.com/articles/bottom-sheet/
    supports: "Modal and non-modal, grab handle weakness, Close button, Back support, swipe difficulty, stacking, when to use"
  - id: s10
    title: "Partial bottom sheet"
    authors: []
    publisher: "Google"
    site: "Android Developers"
    type: official documentation
    published: null
    updated: "2026-12-24"
    version: null
    accessed: "2026-12-31"
    url: https://developer.android.com/develop/ui/compose/components/bottom-sheets-partial
    supports: "skipPartiallyExpanded and partial display"
  - id: s11
    title: "ModalBottomSheet"
    authors: []
    publisher: "Google"
    site: "Android Developers"
    type: official documentation
    published: null
    updated: "2026-12-08"
    version: null
    accessed: "2026-12-31"
    url: https://developer.android.com/reference/kotlin/androidx/compose/material3/ModalBottomSheet.composable
    supports: "Modal behaviour, default drag handle, use for long lists of actions"
  - id: s12
    title: "BottomSheetScaffold"
    authors: []
    publisher: "Google"
    site: "Android Developers"
    type: official documentation
    published: null
    updated: "2026-12-08"
    version: null
    accessed: "2026-12-31"
    url: https://developer.android.com/reference/kotlin/androidx/compose/material3/BottomSheetScaffold.composable
    supports: "Standard sheet definition, peek height, default drag handle"
  - id: s13
    title: "ModalBottomSheetProperties"
    authors: []
    publisher: "Google"
    site: "Android Developers"
    type: official documentation
    published: null
    updated: "2026-12-16"
    version: null
    accessed: "2026-12-31"
    url: https://developer.android.com/reference/kotlin/androidx/compose/material3/ModalBottomSheetProperties
    supports: "Back press and outside click dismissal defaults"
  - id: s14
    title: "<dialog closedby>"
    authors: []
    publisher: "Can I use"
    site: "Can I use"
    type: data
    published: null
    updated: null
    version: null
    accessed: "2026-12-31"
    url: https://caniuse.com/wf-dialog-closedby
    supports: "Browser support for closedby"
  - id: s15
    title: "Bottom sheets"
    authors: []
    publisher: "Google"
    site: "Material Components for Android docs"
    type: official documentation
    published: null
    updated: null
    version: null
    accessed: "2026-12-31"
    url: https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md
    supports: "Android Views classes, 640dp max width, drag handle tap and 48dp target"
---

## When to use it

- Extra details or a few actions on a phone, opened by the user; not for things needed all the time [s9]
- When people need to refer to the content behind while working in the sheet [s9]
- Content with a short preview and a fuller view [s3]
- A modal sheet when it must be handled before going back to the page [s1][s9]
- Not for long or complex content, lengthy reading, or replacing normal page-to-page flows [s9]
- Not for a critical yes/no decision; prefer an alert or modal dialog (no source)
- On iOS, choices about an action just started go in an action sheet [s5]. Material also uses modal sheets for action lists, including long ones [s11]
- A side sheet comes from the left or right and is also called a drawer or flyout [s7]
- A popover points at its source; Apple says to avoid it in compact views and use a sheet instead [s4]

## Best practices

- Show a drag handle (Apple: grabber) when the sheet resizes, and let a tap cycle heights [s3][s15]. Give it a 48dp target on Android [s15].
- Add a visible Close button; do not rely on the handle, which is easy to miss [s9].
- Offer two heights when there is a preview and a full view [s3].
- Give every drag action a tap or click alternative. A keyboard path alone does not meet WCAG 2.5.7; keyboard access is required separately. Exceptions: essential dragging and unmodified browser behaviour such as scrolling [s2].
- For a modal sheet, move focus in on open, keep Tab inside, close on Escape and return focus to the trigger [s1].
- Support swipe to dismiss, and confirm with an action sheet if there are unsaved changes [s3].
- Let the system Back button or gesture close the sheet [s9].
- Pair Done with Cancel or Back [s3].
- Show one sheet at a time; close the first before opening another [s3][s9].

## Trade-offs

- Gain: the page stays in view as context [s9]. Cost: less room, so long content reads poorly [s9].
- Gain: swiping down is a familiar way to dismiss [s3]. Cost: it can need a long, precise gesture that some people cannot make [s9].
- Gain: a non-modal sheet lets people act on the page [s3]. Cost: focus order between page and sheet becomes your job (no source).
- Cost: a handle near the top of a full-height sheet can clash with the phone's notification gesture [s9].

## Common mistakes

- Mistake: drag is the only way to resize or dismiss. Fix: add tap targets and a Close button [s2][s9].
- Mistake: a sheet on top of a sheet. Fix: close the first one first [s3][s9].
- Mistake: Done with no way to leave without saving. Fix: add Cancel or Back [s3].
- Mistake: Back leaves the whole page while a sheet is open. Fix: make Back close the sheet [s9].
- Mistake: in Compose, hiding a modal sheet but leaving it composed. Fix: remove it after hide() finishes [s8].

## Examples

- Notes on iPhone and iPad uses a non-modal sheet for text formatting while the note stays editable [s3].
- A share sheet shows the most relevant items at the medium detent; compose sheets in Mail and Messages open only at full height [s3].

## Demo idea

Show a modal sheet with a handle, a partial and a full height, a Close button and tap-to-resize. Settings to change: modal or non-modal, drag on or off, number of heights, scrim opacity. Compare with a side sheet on the same screen.

## Where professionals disagree

- Apple says to include a grabber in a resizable sheet [s3]. Laubheimer (NN/g) finds the handle easy to ignore and wants a Close button too [s9].
- Apple says people expect swipe to dismiss [s3]. Laubheimer warns it can be hard and should not be the only way [s9].
- Long lists: Material's reference suggests modal sheets for long lists of actions [s11]; Laubheimer advises against lengthy content in a sheet [s9]. These are close but not identical cases.

## Gaps

- Material Design 3 guideline pages did not load; Android facts come from API references and library docs, not design guidance.
- The 50dvh, 90dvh and 0.32 scrim values in the agent prompt are our suggestion (no source). 640 and 48 follow Android values [s15], applied to web by us.
- No source found giving the Compose peek height or sheet width in dp.
- No source checked for desktop web bottom sheets.
- The Indonesian search phrases are unverified guesses at casual usage.
