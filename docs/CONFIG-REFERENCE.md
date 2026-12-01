# Configuration reference

All paths below are relative to `dist/config/`. Numbers for pixel-only settings are documented in the comments; flexible size settings accept CSS strings. Use `enabled: false` to remove a configurable visible object. Fonts are loaded in `site.theme.fonts`, inherited from `site.theme.fontFamily`, and overridden with `fontFamily` on any text object.

| File / object | Controls |
| --- | --- |
| `helpers.js` → `text()` | Standard text object; enabled, string, font inheritance, arbitrary supported text overrides |
| `helpers.js` → `surface()` | Base color array/angle, image switch/source/fit/position/opacity, overlay switch/color array/angle/opacity |
| `site.js` → `metadata` | Browser title, description, document language |
| `site.js` → `theme` | Global font/loadable fonts, page/background/accent/border/focus colors, width, padding, scrolling, shared motion |
| `site.js` → `accessibility.skipLink` | Keyboard skip-link text/style/visibility |
| `site.js` → `navigation` | Visibility, sticky height, solid color/opacity/blur, border, link gap, independent links, right name and brand mark |
| `site.js` → `footer` | Visibility, background/angle, border, padding, copyright, note, back-to-top text |
| `home.js` → root / `surface` | Section visibility, viewport minimum height, background layers |
| `home.js` → `textGroup` | Whole-group switch, gap, two independently styled and switchable text lines |
| `home.js` → `socials` | Group switch, tile and icon size, spacing, color, background, borders/radius, hover colors, custom image icons, item switches/URLs |
| `home.js` → `email` | Text, recipient, compose subject, text styles and visibility |
| `home.js` → `cornerNote`, `scrollCue` | Independent supporting labels, styles, scroll target and switches |
| `about.js` → `layout` | Left/middle/right desktop tracks and gap |
| `about.js` → `profile` | Image source/alt, height, crop, fit, border color/width, radius, visibility |
| `about.js` → `resume` | Download path/name, label typography, colors/hover, border/radius/padding, independent download icon |
| `about.js` → `introduction` | Group visibility, title, subtitle, shared paragraph style and any number of strings/styled paragraphs |
| `about.js` → `software` | Icon tiles using the same schema as socials, plus independently styled title |
| `about.js` → `skills` | Title, 1/2/automatic columns, automatic threshold, gaps, shared/individual skill text styles, bullet character/color/visibility |
| `projects.js` → `grid` | Visibility, desktop/tablet/mobile columns, gap, aspect ratio/fit, border/radius, hover scale/animation, overlay, title/subtitle |
| `projects.js` → `filter` | Full sidebar switch, width/background/angle/border/radius/padding/gap, title/All/category styles, checkbox appearance, count, custom category list |
| `projects.js` → `empty` | No-results text/style/visibility |
| `project-data.js` → each project | Switch, unique ID, name, description, discipline, metadata, filter tags, thumbnail, hero, optional text overrides, categories, media, per-project page overrides |
| `project-page.js` → `intro` | Switch, minimum height, left width percentage, both surfaces, blend separator, title/description/eyebrow/metadata styles |
| `project-page.js` → `categoryNav` | Switch, background/angle/border/padding/gap, left/center alignment via alignLeft, parent/child text styles, submenu background, hover color, disclosure icon size/color |
| `project-page.js` → `content` | Switch, solid/gradient background/angle, max width, padding/gap, category/subcategory/media title and caption styles |
| `project-page.js` → `content.image` | Shared image visibility, radius, border, fit, maximum height; per-item aspect ratio/position overrides |
| `project-page.js` → `content.viewer` | Visibility, height/minimum, background/border/radius, loading/empty/error text, native Marmoset embed/global options |
| `project-page.js` → `content.video` | YouTube player, thumbnail-first loading, privacy host, play-button/text styles, player parameters |
| `performance.js` | Image priority/lazy loading/decoding/dimensions, embed loading distance, data-saver policy |
| `project-page.js` → `back`, `notFound` | Back link and missing-project text/styles |
| `project-data.js` → `categories` | IDs, switches, labels, optional independent heading style, ordered subcategories |
| `project-data.js` → `media` | Switch, ID, image/model(Marmoset)/video(YouTube)/Sketchfab type, category/subcategory tags, source, alt text, independent title/caption, image/viewer overrides |
| `contact.js` → root | Visibility, viewport minimum height, surface, eyebrow/title/description/email text |
| `contact.js` → `form` | Switch, gmail/mailto/endpoint mode, recipient/subject/endpoint/body format/timeout, background/borders/padding/gap |
| `contact.js` → `form.fields` | Independent visibility/type/labels/placeholder/required/validation length/autocomplete/rows/full width |
| `contact.js` → `form.input`, `labelStyle`, `inputStyle` | Shared field appearance and typography; individual field overrides |
| `contact.js` → `form.submit`, `note`, `status`, `messages` | Button and supporting text switches/styles, editable feedback strings |

## Text properties

`enabled`, `text`, `fontFamily`, `fontSize`, `fontWeight`, `fontStyle`, `lineHeight`, `letterSpacing`, `wordSpacing`, `textTransform`, `textDecoration`, `textAlign`, `color`, `opacity`.

Plain string paragraphs and skill items use their shared style. Change a string into `text('...', {...})` to give it an individual switch or override. IDs, URLs, and accessible icon names are data fields rather than visible text style objects.

## Files and organization

```text
portfolio/
  README.md
  START-WINDOWS.bat
  server.mjs
  package.json
  package-lock.json
  THIRD-PARTY-NOTICES.md
  THREE-LICENSE.txt
  docs/
    CUSTOMIZATION.md
    CONFIG-REFERENCE.md
    3D-AND-CONTACT.md
    VALIDATION.md
    V2-CHANGES.md
  dist/                          ← upload this folder's contents to your host
    index.html
    project.html
    marmoset.html                ← isolated native Marmoset frame
    config/                      ← daily edits happen here
    css/styles.css               ← expanded component and responsive styles
    js/                          ← application rendering and interactions
    assets/
      favicon.svg
      images/                    ← supplied sample art; replace with your own
      models/                    ← model files; create project subfolders
      documents/                 ← résumé / downloadable files
      fonts/                     ← local fonts and their licenses
  tools/
    check.mjs
```

Use lowercase, hyphenated IDs and filenames; avoid spaces in filenames where practical. Add subfolders for each project as the portfolio grows.
