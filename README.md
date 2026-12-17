# Villa Solenne — Interactive Residence

A real-time architectural walkthrough built with React, TypeScript, Vite, Tailwind CSS, Three.js, React Three Fiber, and Drei.

## Run locally

```bash
npm install
npm run dev
```

Create and preview a production build with:

```bash
npm run build
npm run preview
```

## Tour controls

- **Explore:** orbit, pan, and zoom around the property.
- **Walk:** click and drag to look around, use **W/A/S/D** to walk, and press **Esc** to leave first-person mode. Pointer lock is enabled when the browser permits it.
- **Overview:** view the whole residence from an elevated garden angle.
- Choose a floor, then a room to transition directly to it. The stair route is walkable between both floors.
- Use the sun/moon control for the daylight and illuminated night scenes.

## Components

- `src/components/VillaScene.tsx` — renderer, lighting, camera transitions, first-person controls, and collision handling.
- `src/components/Architecture.tsx` — two-floor shell, curtain glazing, partitions, stairwell, balconies, and built-in lighting.
- `src/components/Interiors.tsx` — room furniture, kitchen, bathrooms, beds, lounge furniture, and interior details.
- `src/components/Landscape.tsx` — pool, outdoor living, pergola, palms, garden lighting, driveway, and boundary walls.
- `src/lib/rooms.ts` — room destinations and floor metadata.
- `src/App.tsx` — welcome screen, room selector, camera controls, lighting mood, and responsive interface.
