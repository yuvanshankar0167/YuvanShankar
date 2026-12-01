# Version 1.1 validation — 1 October 2026

34 browser/server checks passed. The welcome screenshot is pixel-identical to the previous version at 1440 × 960; original artwork bytes are unchanged. Checks cover Gmail URL encoding, email-app mode, both category alignments, hover dismissal including focused controls and categories without children, keyboard/submenu navigation, YouTube in-page embed creation, Marmoset API option forwarding, missing-model feedback, mobile overflow, image priorities, caching, compression, and model byte ranges.

The Marmoset API and YouTube player responses were stubbed in the automated integration checks. A separate live network check successfully loaded the official Marmoset library and confirmed its embed and WebViewer functions. No real .mview export or user-owned YouTube video was supplied, so actual model rendering and video availability have not been verified. Gmail compose URLs were intercepted; no email was sent or account accessed. Configure your own content and test it before publishing.

`npm run check` passes with an expected warning for the unconfigured Marmoset sample slot.

---

## Historical version 1.0 checks (old renderer; retained for reference)

# Validation performed

The delivered version was checked locally on 30 September 2026 using Chromium-based Microsoft Edge, including headless browser interaction checks and visual inspection of desktop/mobile screenshots. These are viewport emulations, not physical iOS/Android device tests.

## Functional checks

- Three sample projects render with all local images/fonts present.
- Welcome height fits the initial desktop viewport below the top bar.
- The two hero text lines are centered as a group; disabling either one leaves one centered line.
- Single-category and multi-category OR filters produce the expected project counts.
- Choosing a category clears All; choosing All clears categories and restores all projects.
- Disabling the filter removes its sidebar and preserves all projects.
- Optional phone and email field types are correct.
- Project categories stick immediately below the site navigation.
- Subcategories reveal on hover and their links target the correct content sections.
- Disabling project categories removes their headings/navigation and preserves media rows.
- An unknown project URL displays the missing-project state.
- The included glTF model and included ASCII FBX cube both load in the local viewer.
- Wireframe, auto rotation, and reset controls respond.
- Global font changes inherit through the page; an individual font override takes precedence.
- Disabling the global bar removes both the bar and its height reservation.
- Contact endpoint success submits the expected fields and resets the form.
- A failed endpoint displays feedback and preserves the visitor's text.

## Layout checks

No horizontal page overflow was found at viewport widths 320, 390, 768, 1440, and 1920 pixels with the supplied content. The mobile gallery uses one column. Project introductions stack on smaller screens. A reduced viewport equivalent to 200% desktop zoom was checked for overflow.

Visual inspection covered the welcome, About, Projects, Contact, project introduction, and 3D viewer. The navigation, text contrast, portrait crop, contact-field spacing, and mobile layouts were reviewed.

## Static checks

`npm run check` validates the seven default configuration modules, application JavaScript syntax, project IDs, media IDs/types, category references, and enabled local asset paths. The shipped defaults pass.

## Scope limits

No real contact email was sent; endpoint tests used mocked HTTP responses. The mailto workflow depends on a visitor's email handler. No real Sketchfab account/model was configured. The included samples verify loader behavior, not every possible external FBX export or compressed glTF extension. WebGL depends on device/browser support. The website has not been publicly deployed.

After replacing sample content, run `npm run check`, review your own long text/large files at mobile widths, verify model textures, and test actual delivery through your selected form service.
