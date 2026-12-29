# CRUCIAL COMMUTATOR

An industrial molten-metal puzzle-action game built with **TypeScript**, **HTML5 Canvas**, and **Vite**.

## Overview

In **CRUCIAL COMMUTATOR**, you operate high-voltage commutator rotors inside an industrial foundry. Align positive (`+`) and negative (`−`) carbon brushes with rotating commutator segments, redirect energy beams using 45° rotating mirror panels, and melt cooling slag obstacles before thermal overload or time expiration.

## Features

- **3 Progressive Sectors**:
  - **Sector 1 — Ignition (Beginner)**: Guided hints, slower rotor, 1 mirror challenge, 1 slag obstacle.
  - **Sector 2 — Conduction (Medium)**: High-voltage conduction bay, dual counter-rotating rotors, 3 mirrors, 3 slag obstacles, 90s timer.
  - **Sector 3 — Overdrive (Hard)**: Crimson overdrive foundry, faster dual rotors, 4 mirrors, 4 slag obstacles, 60s timer.
- **Core Systems**:
  - Direct Current (DC) Ohm's law simulation ($I = V / R$), electrical stability tracking, and circuit interruption detection.
  - Ray-segment mirror reflection with multi-bounce energy pathways.
  - Procedural Web Audio API synthesizer for industrial background music, rotor hum, and SFX.
  - Local progress persistence (`localStorage`) for unlocked levels and best scores.

## Controls

- `A` / `Left Arrow`: Engage `+` Brush
- `D` / `Right Arrow`: Engage `−` Brush
- `Space`: Engage Both Brushes
- `Mouse Click`: Rotate Mirror Panel (45°) / UI Buttons
- `Esc` / `P`: Pause / Resume

## Development

```bash
npm install
npm run dev      # Start Vite dev server
npm run build    # Typecheck & build production bundle to dist/
npm test         # Run full Vitest regression suite
```
