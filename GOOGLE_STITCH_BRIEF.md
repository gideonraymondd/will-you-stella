# Google Stitch Design Brief

## Project

Create a personal, romantic, mobile-first website for a boyfriend to ask his girlfriend to become his girlfriend. The experience is reached from QR codes attached to physical gifts. It should feel like one thoughtful journey, with small discoveries that build toward the question.

## Design direction

- Make **light blue the dominant color**. Use a soft sky palette: pale blue backgrounds, a slightly stronger blue for primary actions, and deep navy for readable text.
- Add restrained warm accents such as cream, soft pink, or a little yellow so the site feels affectionate rather than cold.
- Aim for a personal, dreamy scrapbook mixed with a polished photo journal. Use delicate paper details, handwritten-style accents, small doodles, and generous whitespace. Keep the interface clear and contemporary.
- Make it feel made for one person, not like a generic product dashboard or a wedding template.
- Prioritize phone screens because the recipient will most likely open the site by scanning a code on a phone. Also show how the design adapts to desktop.
- Use Indonesian for interface copy. Keep the writing warm, sincere, and short. Use editable placeholders such as `[Nama]`, `[Pesan personal]`, and `[Tanggal]` where personal details are unknown.

## Information architecture

Design a small, connected experience with these destinations:

1. **Home / welcome** — a personal greeting, a short invitation to explore, and clear cards or navigation to the experience sections.
2. **Scan barcode / QR** — a dedicated menu item and screen for scanning a code attached to a gift. Include a camera permission state, scanning frame, success state, and a manual code-entry fallback. A successfully scanned gift should reveal its matching gift message or destination.
3. **1000 reasons jar** — a charming illustrated glass jar filled with folded notes. The recipient can tap the jar or a button to draw and reveal one reason at a time. Show progress (for example, “12 dari 1000”), a next-note action, and an optional shuffle action. Do not present all 1000 reasons as a long wall of text.
4. **3D art gallery** — a gallery with a tactile 3D presentation, such as a horizontally browsable 3D card carousel or a gently layered photo wall. Provide visible previous/next controls and a way to open an image with its caption. The effect should remain usable on a phone and not depend on hover.
5. **Photobooth** — a playful camera screen with a large preview, simple frame/filter choices, capture and retake actions, and a clear save/download action. Show a graceful state when camera access is unavailable.
6. **The question** — a special, emotionally clear finale: “Mau jadi pacarku?” with two approachable response buttons and a celebratory response state. Keep both choices visible, easy to tap, and respectful; do not make the interface guilt or pressure the recipient.

## Suggested journey

The welcome screen introduces the gift trail. The recipient can browse the jar, gallery, and photobooth in any order. Scanning a gift code reveals a contextual note and can invite her to another part of the site. The question is presented as the emotional finale, but it remains easy to reach from the main navigation.

## Screens and states to generate

Create a coherent set of screens, not just a single landing page:

- Mobile welcome page with compact navigation and the start of the gift journey.
- Mobile scan page: ready to scan, permission/help state, successful scan, and manual entry fallback.
- Mobile reasons jar page: closed/full jar, revealed note, and progress.
- Mobile 3D gallery page and expanded photo/caption view.
- Mobile photobooth page, including camera-unavailable state.
- Mobile proposal page and a gentle celebratory answer state.
- One desktop view showing how the navigation and content expand at wider widths.

## Interaction and accessibility guidance

- Use clear labels and visible touch targets; never rely on hover alone.
- Make the 3D gallery browsable with buttons or swipe, and include a reduced-motion-friendly presentation.
- Make the scan screen explain why camera access is requested and provide a usable fallback.
- Preserve readable text contrast against the light backgrounds.
- Keep motion soft and optional. Avoid distracting effects that compete with the personal message.
- Show realistic empty, permission, success, and error states where relevant.

## Visual system hints

- Dominant surfaces: pale sky blue and white, with subtle gradients used sparingly.
- Primary action: medium sky blue with strong readable text.
- Text: deep navy or blue-gray; avoid pale text for body copy.
- Components: rounded cards, soft borders, light shadows, paper-note shapes, small heart/star/cloud details used sparingly.
- Typography: friendly readable sans serif for body copy, with a restrained handwritten or expressive display accent for a few emotional headings.
- Use realistic image placeholders in the gallery and photobooth; do not invent personal photos or specific memories.

## Copy-paste prompt for Google Stitch

Design a polished, mobile-first romantic website in Indonesian for a boyfriend asking his girlfriend to become his girlfriend. She will reach it by scanning QR codes attached to physical gifts. The experience should feel like one personal gift journey that builds toward the final question, not a generic dashboard.

Use light blue as the dominant color: pale sky-blue and white backgrounds, medium sky-blue primary buttons, deep navy readable text, and restrained cream or soft-pink accents. Give it a dreamy personal scrapbook and photo-journal feeling with delicate paper details, small doodles, generous whitespace, and a few handwritten-style accents. Keep it modern, warm, sincere, and easy to use.

Design these connected destinations: (1) a welcome page with a short personal greeting and navigation; (2) a dedicated “Scan Barcode / QR” menu and scanner page with camera permission, scanning frame, success state, and manual code entry fallback; (3) a “1000 Reasons” page centered on a cute glass jar filled with notes—the user draws and reveals one note at a time, with progress such as “12 dari 1000” and next/shuffle actions, not a wall of 1000 text items; (4) an art gallery presented as a tactile 3D horizontally browsable card carousel or layered photo wall, with previous/next controls, swipe support, and an expanded photo caption view; (5) a playful photobooth with camera preview, frame/filter choices, capture, retake, save/download, and camera-unavailable state; (6) a special finale asking “Mau jadi pacarku?” with two visible, easy-to-tap response buttons and a gentle celebration state. Keep the response respectful and free from pressure.

Generate a coherent set of mobile screens for all destinations and key interaction states, plus one desktop layout. Prioritize thumb-friendly controls, readable contrast, accessible labels, reduced-motion support for 3D effects, and useful permission/error/empty/success states. The gallery and photobooth should use neutral image placeholders, not invented personal photos. Use placeholders like [Nama], [Pesan personal], and [Tanggal] for details that are not provided. Keep the navigation simple and consistent across screens.
