# Requested update — version 1.1

This update starts from the original ZIP. The home layout, artwork files, About section, gallery filters, colors, fonts, résumé, footer, and existing project descriptions remain intact. The changes below are limited to the requested contact action, category behavior, media types, and delivery performance.

## Contact button

In `dist/config/contact.js`, `form.mode` now defaults to `'gmail'`. Submitting valid fields navigates to browser Gmail with the recipient, subject, and entered details prefilled. Gmail may ask the visitor to sign in. They still press Send themselves; the website does not send email automatically.

Set `mode: 'mailto'` to open the visitor's configured email app instead. The existing `'endpoint'` option is preserved. Update `recipient` to your real address. The button appearance and form fields have not changed.

## Category alignment and hover

In `dist/config/project-page.js`:

```js
categoryNav: {
  enabled: true,
  alignLeft: false, // false = center; true = left
  // Other existing properties remain here.
},
```

This setting controls the category bar and subcategory rows on desktop and mobile. A project can override it with `page: { categoryNav: { alignLeft: true } }`.

Hovering another category closes the previous submenu, even when the new category has no children. Leaving the bar and its submenu closes it even if a category control retains focus. The submenu remains reachable while crossing the bar's padding. Touch disclosure buttons, keyboard operation, Escape, and outside-tap dismissal remain supported.

## Marmoset replaces the old renderer

`type: 'model'` now uses Marmoset. Put your Toolbag `.mview` export under `dist/assets/models/` and set the media item's `src`. Raw FBX/GLB files must first be imported into Toolbag and exported as `.mview`; changing the filename extension does not convert them.

No `.mview` export was provided. The existing crystal model slot therefore has a blank `src` and an explicit setup message. Its old glTF source and sample cube remain in the assets folder for your reference, but the Three.js renderer is removed and no longer loads. The website cannot generate a Toolbag export by itself.

The native Marmoset UI remains enabled. Its exported scene controls provide the renderer's own supported features; this site does not attempt to recreate them. The configuration exposes the documented embed/global options. Unsupported Toolbag render effects and undocumented internal APIs are not promised. See [Marmoset's integration guide](https://marmoset.co/posts/viewer-integration-guide/) and [export format support](https://docs.marmoset.co/docs/marmoset-viewer/).

## YouTube media

Add `type: 'video'` to the same media array, with a YouTube URL in `url`. Each video gets one full-width row and supports the same category, subcategory, title, caption, and enabled fields. A disabled example is included rather than publishing an unrelated video as your work.

See **3D-AND-CONTACT.md** for complete examples and all new settings.

## Loading optimizations without artwork changes

- Original PNG files are byte-for-byte unchanged: no resizing, quality reduction, or re-encoding.
- Above-the-fold hero artwork gets high fetch priority; other images load lazily and decode asynchronously.
- Known image dimensions reserve space to reduce page jumping. Add dimensions for new images in `performance.js`.
- YouTube shows a lightweight thumbnail until clicked, then starts the embedded player. The thumbnail does not limit video quality.
- Marmoset frames initialize near the viewport. On browsers reporting Save-Data or a 2G connection, native click-to-load remains available instead of automatically downloading the scene.
- The local server supports model byte-range requests, streamed assets, conditional caching (304), and lossless gzip compression for text/code. Config changes are revalidated so refresh still picks them up.

These measures reduce unnecessary transfers; they cannot make a large asset instantaneous on a slow connection. YouTube independently adapts playback to the connection and available video encodes. No reduced-quality model export or texture downscaling is performed here.

For deployment, use a static host/CDN that supports HTTPS, byte ranges, ETags, and Brotli/gzip for code. Most managed static hosts provide these, but verify the actual response headers. Uploading `dist/` does not transfer the local Node server's behavior to an unrelated host. Keep filenames versioned if configuring long-lived asset caching on your host.
