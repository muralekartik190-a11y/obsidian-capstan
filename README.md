# Vitric-Edge Capstan

A single-screen HTML5 Canvas barge-hauling game set in an obsidian glass quarry, built with vanilla JavaScript and CSS.

The fixed landscape scene is drawn in Canvas with faceted basalt cliffs, reflective glass seams, animated water, quarry machinery, timber-and-iron platforms, cargo, haze, and drifting particles.

The capstan ratchets in visible tooth-by-tooth strokes and tracks idle, ready, rotating, locked, pulling, and released states.

## Run

Serve this folder over HTTP, then open `http://localhost:8000`:

```powershell
py -m http.server 8000
```

The game uses no external engine, packages, fonts, or image assets.

## Controls

- Use **A/D** or **Left/Right** to move along the station platform.
- Use **W/Up** and **S/Down** at the ladder to climb between the station and quay.
- Press **E** near the capstan to engage; hold **Space** to operate its ratchet. Press **S** or **E** again to release.
- Hold the mouse button over the capstan to select and operate it.
- Press **Escape** to pause or resume. Press **R** to retry after a run.
