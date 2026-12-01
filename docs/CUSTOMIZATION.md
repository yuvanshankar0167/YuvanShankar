# Customization guide

## 1. How configuration works

Open the files in `dist/config/` in a text editor. They are JavaScript modules, not JSON: comments, trailing commas, and helper calls such as `text(...)` are allowed. Keep commas between properties and list items. Refresh the browser after saving. Asset paths are relative to the HTML pages, for example `assets/images/my-art.jpg` — do not use a Windows disk path.

The helper `text('Your wording', { ...styles })` creates an object with `enabled: true`, your text, `fontFamily: null`, and your overrides. You can also write the complete object directly. `surface({...})` supplies the shared background defaults; its full definition is in `helpers.js`.

## 2. Enable or disable elements

Set `enabled: false` on a section, text object, image, overlay, button, icon, filter, category, model, or list item to hide it. Restore `true` to show it. An omitted switch is treated as enabled for a present object. Use explicit switches when adding content.

```js
title: text('This title is hidden', { enabled: false }),
resume: {
  enabled: true,
  // Other button settings...
  icon: { enabled: false, name: 'download', size: 19 },
},
```

The top-level `enabled` in each section config removes that section. Its standard navigation link is also omitted. `site.enabled: false` hides the site. `site.navigation.enabled: false` also removes its reserved height. Turning off a *surface* removes that surface's background layers, not the content above it. Turn off the containing section to remove the whole section.

For lists of strings, a string is enabled automatically. Convert it to a text object to disable or style it individually:

```js
items: [
  '3D modeling',
  text('Character art', { enabled: false }),
  text('Lighting', { color: '#ffb46d' }),
],
```

## 3. Change the global font once

In `site.js`, edit:

```js
theme: {
  fontFamily: 'Georgia, serif',
  // Keep the other theme settings.
},
```

Every text element, form field, button, and heading inherits this family unless it explicitly overrides it. The bundled default is **Space Grotesk**, hosted locally. System fonts such as `Arial, sans-serif` or `Georgia, serif` need no font file.

### Install a custom font

1. Obtain a webfont with a license that permits web use (WOFF2 is recommended).
2. Copy it into `dist/assets/fonts/`, for example `MyFont-Regular.woff2`.
3. Add an entry to `site.js` → `theme.fonts`:

```js
fonts: [
  { enabled: true, family: 'My Font', src: 'assets/fonts/MyFont-Regular.woff2', weight: '400', style: 'normal' },
  { enabled: true, family: 'My Font', src: 'assets/fonts/MyFont-Bold.woff2', weight: '700', style: 'normal' },
],
fontFamily: '"My Font", sans-serif',
```

Only reference files that exist. For a variable font, use its supported weight range such as `'100 900'` in a single entry. Keep the bundled entry if any individual text still uses Space Grotesk. Font family spelling must match exactly. Loading is asynchronous with a readable fallback.

### Override one text's font

For example, in `home.js`:

```js
second: text('Portfolio', {
  enabled: true,
  fontFamily: 'Georgia, serif',
  fontSize: 'clamp(3.5rem, 10vw, 10rem)',
  fontWeight: 400,
  color: '#ffffff',
}),
```

Return `fontFamily` to `null`, or remove that override, to inherit the global font again. Per-text fonts must be installed system fonts or loaded using `theme.fonts`. A font name alone does not download a font.

### Complete text style example

These fields work for titles, paragraphs, navigation labels, form labels/input styles, skills, project titles, captions, filter labels, footer text, and viewer controls:

```js
text('Your text here', {
  enabled: true,
  fontFamily: null,             // null = global family
  fontSize: '1rem',             // CSS units or clamp()
  fontWeight: 500,              // font must support the chosen weight
  fontStyle: 'normal',          // normal, italic, oblique
  lineHeight: 1.7,
  letterSpacing: '0.02em',
  wordSpacing: '0em',
  textTransform: 'none',        // uppercase, lowercase, capitalize
  textDecoration: 'none',       // underline, line-through, etc.
  textAlign: 'left',            // left, center, right
  color: '#f2eee7',
  opacity: 1,                  // 0 to 1; affects this text only
}),
```

You only need to write the properties you want to override. Shared component text styles apply first; individual text properties take precedence. Using `clamp()` makes heading sizes responsive. Avoid fixed large font sizes on mobile. The global font does not change graphical brand marks in custom SVG/PNG icon files.

## 4. Background images, colors, and overlays

The welcome, About, Projects, Contact, and project intro surfaces share this structure:

```js
surface: surface({
  enabled: true,
  background: ['#151515'],
  backgroundAngle: 135,
  image: {
    enabled: true,
    src: 'assets/images/my-background.jpg',
    alt: '',
    fit: 'cover',
    position: 'center',
    opacity: 1,
  },
  overlay: {
    enabled: true,
    background: ['#000000', '#3d1808'],
    backgroundAngle: 110,
    opacity: 0.55,
  },
}),
```

- One color in `background` produces a solid color. Two or more produce an evenly spaced linear gradient.
- `backgroundAngle` uses CSS degrees: 0 points upward, 90 points right, 180 points down.
- Alpha colors work too, for example `#00000000` or `rgba(0,0,0,0.4)`.
- The surface base, image, and overlay are separate layers. The overlay appears above the image and below the content.
- Solid background only: disable `image` and `overlay`, set the surface `background`.
- Image only: enable `image`, disable `overlay`.
- Image plus overlay: enable both. Overlay opacity 0 is invisible; 1 is fully opaque for opaque colors.
- The content area, footer, filters, and project category bar also accept background color arrays and an angle.

Decorative backgrounds should use `alt: ''`. Content images need descriptions. `cover` fills and may crop; `contain` preserves the whole image. `position: 'center 25%'` adjusts the visible crop.

## 5. Welcome and top bar

`site.navigation` controls sticky bar height in pixels, solid background, background opacity, blur, border, link gap, each link label, and the right-side name/mark. Opacity affects the background, so text stays readable. The name and links are independent text objects.

`home.textGroup.first` and `second` contain the two center lines. The layout centers their **combined box**. Disabling either line automatically centers the remaining line; changing the gap needs no layout edits. `textGroup.enabled` hides both. The bottom social icons, email, corner note, and scroll cue have separate switches.

### Add socials

```js
items: [
  { enabled: true, label: 'ArtStation', icon: 'artstation', href: 'https://www.artstation.com/YOUR_NAME' },
  { enabled: true, label: 'My studio', src: 'assets/images/studio-icon.svg', href: 'https://example.com' },
],
```

Built-in icon keys: `artstation`, `instagram`, `linkedin`, `blender`, `photoshop`, `maya`, `zbrush`, `substance`, `unreal`, `mail`, `download`. Several software badges are stylized lettermarks rather than official product logos. Unknown keys display their first two characters. Supply `src` to use an official/custom image. SVG/image icon colors must be changed in that file; built-in line icons follow `iconColor`.

The shared group controls `size`, `iconSize`, `gap`, `iconColor`, `backgroundColor`, `borderColor`, `borderWidth`, `borderRadius`, `hoverBackground`, and `hoverColor`. An individual item can override any of these. Social links open in a new tab. Email uses `mailto:` and opens the user's configured email handler.

## 6. About

- Adjust `layout.left`, `middle`, `right` and `gap` for desktop column proportions.
- `profile` controls image, size, crop, border color/width, and radius.
- Copy your résumé PDF to `assets/documents/`, then set `resume.href` and `downloadName`, such as `Gourav-Resume.pdf`. Its text, colors, border, padding, and right-side icon are independent.
- `introduction.paragraphs` accepts any number of plain strings or styled text objects. Strings inherit `paragraphStyle`; text objects override it.
- Software uses the same icon group schema as socials. Add an optional `href` to make a badge a new-tab link.
- Skills accept strings or styled text objects. `columns: 'auto'` chooses two columns when the enabled item count reaches `twoColumnThreshold`; set 1 or 2 to choose explicitly. The bullet's character, color, and visibility are editable.

## 7. Projects gallery and filtering

Edit `projects.js` → `grid.columns`, `tabletColumns`, `mobileColumns` for thumbnail counts per row. Defaults are 2 / 2 / 1. Breakpoints are 1100px and 600px. Set gap, thumbnail ratio, border, hover image scale, animation duration/movement, overlay colors/angle/opacity, and title/subtitle styles independently.

Desktop cards show only images until hover or keyboard focus. Touch devices show their titles immediately. Disable `grid.animation` to make transitions instant. `site.theme.motion.enabled` controls shared transitions; reduced-motion preferences disable transitions everywhere.

### Define your categories

In `projects.js`:

```js
categories: [
  { enabled: true, id: 'environments', label: text('Environments') },
  { enabled: true, id: 'stylized', label: text('Stylized', { color: '#eab875' }) },
],
```

In each project's data object:

```js
tags: ['environments', 'stylized'],
```

IDs must match exactly. Selecting one or more categories shows projects matching **any** selected category (OR). Selecting a category clears All; selecting All clears other categories. Unchecking the last selected category restores All. All is the initial state. Projects with no tags remain visible in All.

`filter.enabled: false` removes the sidebar, fills the available width with the grid, and shows all enabled projects. `filter.checkbox.enabled: false` hides the visual checkbox while retaining keyboard-accessible label selection. The panel, text, active color (theme accent), checkbox size/colors/radius, and count are configurable.

### Add a project

Duplicate one complete object in `project-data.js`, then change its `id`, name, description, metadata, tags, thumbnail, hero image, categories, and media. The project ID must be unique and URL-safe, such as `forest-shrine`. Its URL will be `project.html?id=forest-shrine`. Keep a comma between project objects.

Each project may override thumbnail text using `title: text(...)` and `subtitle: text(...)`; override intro text using `introTitle`, `introDescription`, `introEyebrow`, and `introMetadata`. All inherit shared defaults otherwise.

## 8. Project pages, categories, and media

`project-page.js` supplies shared settings. Each project may add a nested `page` object. Objects merge deeply; arrays replace the corresponding shared array.

```js
page: {
  intro: {
    leftPercent: 40,
    left: { background: ['#241c18', '#121212'], backgroundAngle: 120 },
    right: { overlay: { enabled: false } },
    separator: { enabled: false },
  },
  categoryNav: { enabled: false },
  content: { background: ['#111111'] },
},
```

The intro's default split is 30/70 and stacks vertically on mobile. The separator is a configurable gradient over the image edge: keep its first color matched to the left panel's edge color for a seamless blend.

Project categories are separate from main gallery filter tags:

```js
categories: [
  {
    enabled: true,
    id: 'process',
    label: text('Process'),
    title: text('The process', { fontSize: '3rem' }), // optional heading override
    subcategories: [
      { enabled: true, id: 'sketches', label: text('Sketches') },
      { enabled: true, id: 'final', label: text('Final art') },
    ],
  },
],
```

Hover a category to show subcategories in a wrapping row beneath the bar; use the disclosure button on touch or keyboard. Parent and child links scroll to their respective sections. Escape closes the submenu. The category bar sticks below the global bar. Set `categoryNav.alignLeft: true` for left alignment, or false for center. Submenus close when another category is entered or the pointer leaves the bar and submenu. Each category label and content heading can override its font/text styles.

Media appear in category order, then subcategory order, preserving their relative order within each group. Direct category media come before its subcategories. Media assigned to absent/disabled categories are retained at the end without those category headings. `categoryNav.enabled: false` hides the bar and all category headings and displays media in original array order. Independent media titles remain visible unless disabled.

### Add an image row

```js
{
  enabled: true,
  id: 'forest-sketch',
  type: 'image',
  category: 'process',
  subcategory: 'sketches', // omit when assigned directly to a parent category
  src: 'assets/images/forest/sketch.jpg',
  alt: 'Pencil sketch of a shrine among trees',
  title: text('Finding the silhouette', { fontFamily: 'Georgia, serif', fontSize: '1.7rem' }),
  caption: text('Early composition exploration.'),
  image: { borderRadius: 8, fit: 'contain', maxHeight: '1000px' },
},
```

There is exactly one media item per row. Omit a title/caption to have none, or set its `enabled: false`. IDs must be unique within a project. For deliberate cropping, add `image: { aspectRatio: '16 / 9', fit: 'cover', position: 'center' }`.

See **3D-AND-CONTACT.md** for Marmoset .mview models, YouTube video rows, and Gmail/email-app contact setup. Model media now requires a .mview export from Toolbag; the old FBX/GLB renderer is replaced.

## 9. Responsive behavior and CSS

All primary colors, text styles, visible features, backgrounds, and content are configurable. Structural responsive breakpoints, CSS hover/focus mechanics, and base component layout rules are in `dist/css/styles.css`. These rules are deliberately expanded, separated by section, and commented.

`site.theme.pagePadding`, `sectionPadding`, and `maxWidth` control general spacing. `minHeight` in a section sets its minimum height, not a clipping boundary. At normal desktop sizes the welcome occupies exactly the viewport beneath the top bar; extra content can expand the other sections. Long lists, mobile screens, and text enlargement remain scrollable and readable.

After edits, run `npm run check`. If a page goes blank, check the browser console for a config syntax error: missing commas, mismatched braces, and unescaped apostrophes are common causes. Use double quotes or backticks around text containing apostrophes, or escape them.
