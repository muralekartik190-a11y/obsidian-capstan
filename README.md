# Vitric-Edge Capstan

A single-screen HTML5 Canvas barge-hauling game set in an obsidian glass quarry, built with vanilla JavaScript and CSS.

The fixed landscape scene is drawn in Canvas with faceted basalt cliffs, reflective glass seams, animated water, quarry machinery, timber-and-iron platforms, cargo, haze, and drifting particles.

## Run

Serve this folder over HTTP, then open `http://localhost:8000`:

```powershell
py -m http.server 8000
```

The game uses no external engine, packages, fonts, or image assets.

## Controls

- Hold **Space** or **E**, or hold the mouse button over the winch, to crank in the chain.
- Use **W/S** or **Up/Down** to steer the barge through the reefs.
- Press **Escape** to pause or resume. Press **R** to retry after a run.
