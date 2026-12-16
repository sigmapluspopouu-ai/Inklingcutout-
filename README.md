# Motion Studio — prototype

A mobile-first, interactive design prototype for the Android video/motion editor discussed in this project.

## Run the preview

From this directory, run a static HTTP server, for example:

```sh
python3 -m http.server 8000 --bind 0.0.0.0
```

Then open the preview on port 8000. The prototype uses plain HTML, CSS, and JavaScript and has no runtime dependencies or external assets.

## Prototype interactions

- Play/pause and frame-step controls
- Scrub the playhead by dragging/tapping the timeline
- Select tracks and toggle visibility/lock
- Toggle composition guides and the full-preview mode
- Add media, 3D, text, solid, adjustment, null, and shape layers from the bottom toolbar
- Adjust timeline zoom; open the layer/add menu from the stacked-layers control

The editor workspace is intentionally dark and uncluttered, with the tool strip anchored at the bottom. Interface labels are currently in English. Editing controls use large touch targets and are layered above the timeline; the timeline cannot cover the transport toolbar.

This is a visual/interaction prototype, **not yet the native Android app**. It is intended to validate the layout and interaction model before implementing it in Kotlin/Jetpack Compose and connecting a real media engine. Export, editing, grouping, masks, and vector drawing currently display prototype interactions only; they do not process media yet.
