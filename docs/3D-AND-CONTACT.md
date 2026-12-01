# Marmoset, YouTube, and contact setup

## Marmoset models

Export a `.mview` scene from Marmoset Toolbag, copy it into `dist/assets/models/`, and add its path to a model media item. The site uses the official hosted Marmoset library and preserves its native UI. The package does not convert FBX/GLB files or include a Toolbag license.

```js
{
  enabled: true,
  id: 'my-marmoset-model',
  type: 'model',
  format: 'mview',
  src: 'assets/models/my-project/scene.mview',
  category: 'renders',
  title: text('Interactive model'),
  caption: text('Explore the asset in Marmoset Viewer.'),
  viewer: {
    height: 'min(70svh, 720px)',
    marmoset: {
      autoStart: true,
      noUserInterface: false,
      thumbnailURL: 'assets/images/my-project/model-preview.jpg',
    },
  },
},
```

Make sure `category` exists in that project's categories. Omit `thumbnailURL` to use the native model preview. To add another model, duplicate the media object with a unique ID. Upload the asset folder together with the website. This remains a config-driven static website; there is no account-based admin uploader.

### Shared settings

In `project-page.js` → `content.viewer`, configure the container's `enabled`, `height`, `minHeight`, `backgroundColor`, `borderColor`, `borderWidth`, and `borderRadius`. The `loading`, `empty`, and `error` text objects have the usual font/style overrides.

The `marmoset` dictionary exposes:

| Property | Purpose |
| --- | --- |
| `scriptURL` | Official library URL, or your authorized local mirror |
| `width`, `height` | Native embed dimensions when not using full-frame/page preset |
| `autoStart` | Start loading the scene automatically |
| `fullFrame` | Fill this model's isolated frame; default true |
| `pagePreset` | Native standalone-page layout inside the isolated frame |
| `thumbnailURL` | Optional custom preview |
| `transparentBackground` | Native transparent compositing |
| `noUserInterface` | Hide native controls; leave false for the complete viewer UI |
| `hostURL`, `hostImage` | Optional host logo link and image |
| `dataLocale` | Optional mirrored native UI asset location |

Each model receives its own isolated frame, so these settings do not affect other models or the rest of the website. Scene lighting, materials, camera setup, and animation should be authored/exported in Toolbag. Native controls and supported scene features are determined by Marmoset, not by custom Three.js controls. Source: [official integration guide](https://marmoset.co/posts/viewer-integration-guide/).

Not all Toolbag effects are available in web exports. See [Marmoset export support](https://docs.marmoset.co/docs/marmoset-viewer/). Unsupported internal viewer properties are deliberately not exposed as stable settings.

### Existing sample slot

The original crystal slot is retained with `src: ''`, which displays a setup message. Replace this with your own `.mview` path. The old `.gltf` crystal and FBX cube are retained as reference assets, but this version does not render those file types. They can be imported into Toolbag as part of preparing an export. The previous Three.js runtime has been removed.

The official library requires internet access. Host models on the same origin where possible. Cross-origin models require appropriate CORS response headers. The model host should support `Accept-Ranges` and `Content-Length` so previews can request a small part of the file. The included local server supports these. If self-hosting Marmoset's library/UI assets, follow its license and update guidance; no proprietary runtime is redistributed in this ZIP.

## YouTube video rows

```js
{
  enabled: true,
  id: 'environment-breakdown',
  type: 'video',
  url: 'https://www.youtube.com/watch?v=YOUR_VIDEO_ID',
  category: 'process',
  subcategory: 'breakdown', // Optional; must match your project data.
  title: text('Environment breakdown', { fontSize: '1.5rem' }),
  caption: text('From blockout to final lighting.'),
  // Optional full-quality custom preview image:
  poster: 'assets/images/my-project/video-poster.jpg',
  video: {
    clickToLoad: true,
    player: { start: 0, controls: 1, loop: 0, mute: 0 },
  },
},
```

Replace the URL with your own embeddable video. Supported forms include standard watch links, youtu.be links, shorts/live/embed URLs, and an 11-character video ID. Only recognized YouTube hosts are accepted. Video rows support `enabled`, category/subcategory grouping, and independent title/caption styles just like image/model rows.

Shared options are in `project-page.js` → `content.video`:

- `enabled`, `aspectRatio`, border/background/radius settings.
- `clickToLoad`: show a thumbnail and play button first; the full player loads after the click. Set false for a native embedded player when the row approaches the viewport.
- `privacyEnhanced`: use the `youtube-nocookie.com` embed host. Loading its thumbnail still contacts YouTube's image host unless you supply your own poster.
- `play`, `watch`, and `error`: configurable text/style/visibility objects.
- `button`: play-button visibility, color, background, border, radius, and padding. Disabling it falls back to the native embedded player.
- `player`: YouTube parameters such as `controls`, `start`, `end`, `loop`, `mute`, `playsinline`, `rel`, `fs`, `cc_load_policy`, and `hl`. Additional supported parameter keys pass through. A click supplies autoplay; looping supplies the video playlist automatically.

The full player runs inside the website and includes YouTube's supported playback controls. Video owners can disable embedding or restrict availability; in that case the external Watch on YouTube link remains available. See [YouTube's player parameter reference](https://developers.google.com/youtube/player_parameters). YouTube chooses available playback resolutions and adaptive streaming. This website does not recompress the video or force a lower resolution.

## Contact button

In `contact.js`, choose one mode:

```js
mode: 'gmail', // Default: navigate to browser Gmail compose.
recipient: 'you@example.com',
subject: 'New portfolio enquiry',
```

Gmail receives the recipient, subject, and enabled form fields. The URL safely encodes spaces, punctuation, newlines, and Unicode. The visitor may need to sign in and must press Send themselves. The site does not access their mailbox. The compose link opens in the current tab to avoid popup blockers.

For the default email application instead:

```js
mode: 'mailto',
```

This requires a configured email handler. Web browsers cannot reliably detect which email application is installed; select the behavior you want in the config. Neither mode sends mail automatically.

The previous direct endpoint mode remains available:

```js
mode: 'endpoint',
endpoint: 'https://YOUR-SERVICE/YOUR-FORM-ENDPOINT',
endpointFormat: 'json', // or 'form' for URL-encoded fields
timeoutMs: 15000,
```

The endpoint must allow browser requests and deliver the data to your chosen recipient. HTTP 2xx displays success; failures retain entered text. Configure the service separately and do not expose private API keys in public config. Update both the form recipient and the visible email address before publishing.

## Media performance

`performance.js` controls async image decoding, below-fold lazy loading, hero priority, intrinsic image dimensions, embed proximity loading, and data-saver handling. Update its dimensions dictionary when replacing artwork. Original image bytes are unchanged; the local server compresses code/text losslessly and reuses cached unchanged assets. Large model files support streamed byte-range delivery.

These improvements reduce work and bandwidth without reducing artwork quality. Transfer speed still depends on file size, connection speed, hosting, and the third-party services. No instant-loading guarantee is possible on every network.
