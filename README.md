# label-mgr

A React + TypeScript web frontend for the
[MLLabelParser](https://github.com/marnavaldez/MLLabelParser) API. Upload a Mercado Libre (ML)
shipping label PDF and download a compact 4×6 in (100×150 mm) label ready for printing.

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Requirements](#requirements)
- [Getting started](#getting-started)
- [Available scripts](#available-scripts)
- [Project structure](#project-structure)

## Features

- Drag & drop (or pick) a label PDF; the first page is rendered by the API for editing
- Crop **regions** you draw, move and resize on the page with the mouse
  (arrow keys nudge the selected region, <kbd>Shift</kbd> for bigger steps, <kbd>Delete</kbd> removes it)
- **Guides** from the API templates (Mercado Libre with agency pickup, home delivery, full label)
  drawn as dashed boxes; region edges snap to the guides, to other regions and to the page border
- Region list to rename, exclude, reorder (stacking order) or delete regions; the layout is kept
  in `localStorage`, so the next label starts with the same regions
- Live preview of the stacked result inside a 4×6 frame, with how much of the label it fills
- Download the final 300 dpi PNG or print it straight to a 4×6 page
- API status indicator (version, or "sin conexión")

## Tech stack

- [React 19](https://react.dev/) with [TypeScript](https://www.typescriptlang.org/)
- [TanStack Query](https://tanstack.com/query) for API requests and caching
- [Vite](https://vite.dev/) for the dev server and production build
- [Vitest](https://vitest.dev/) and [Testing Library](https://testing-library.com/) for tests
- [Bun](https://bun.sh/) as the package manager

## Requirements

- [Node.js](https://nodejs.org/) 20.19+ or 22.12+
- [Bun](https://bun.sh/) (`curl -fsSL https://bun.sh/install | bash`)
- A running instance of the [MLLabelParser](https://github.com/marnavaldez/MLLabelParser) API

## Getting started

1. **Start the backend.** Follow the MLLabelParser README to run the API on
   `http://localhost:8000`.

2. **Install dependencies and start the frontend.**

   ```bash
   git clone git@github.com:marnavaldez/label-mgr.git
   cd label-mgr
   bun install
   bun run dev
   ```

3. Open <http://localhost:3000>.

During development, requests to `/api/*` are proxied to the API (see `server.proxy` in `vite.config.ts`),
so no CORS configuration is required. The target defaults to `http://localhost:8000`; to point
at a different API, set `API_URL`:

```bash
API_URL=http://192.168.1.50:8000 bun run dev
```

## How coordinates work

Regions are sent to the API as fractions of the page (`x`, `y`, `w`, `h` between 0 and 1), not
pixels. The editor shows a 100 dpi preview while the API crops at 300 dpi, and the same numbers
work for both.

## Available scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Runs the app in development mode at <http://localhost:3000> with hot reload |
| `bun run test` | Runs the test suite in watch mode (`bun run test --run` for a single run) |
| `bun run build` | Type-checks and creates an optimized production build in `dist/` |
| `bun run preview` | Serves the production build locally for a final check |

## Project structure

```text
.
├── index.html                # HTML entry point
├── public/                   # Static assets (favicon, icons, manifest)
├── src/
│   ├── App.tsx               # Root component; sets up the TanStack Query client
│   ├── api.ts                # Calls to the MLLabelParser API
│   ├── types.ts              # Region / Template types (normalized 0-1 coordinates)
│   ├── components/
│   │   ├── Dropzone.tsx      # Empty state: drag & drop PDF upload
│   │   ├── PageEditor.tsx    # Page with guides and draggable / resizable regions
│   │   ├── RegionList.tsx    # Sidebar list of regions
│   │   ├── OutputPreview.tsx # Live stacked preview in a 4×6 frame
│   │   ├── TopBar.tsx        # Header with API status
│   │   └── Icons.tsx
│   ├── containers/
│   │   └── LabelWorkspace.tsx # Screen state: file, templates, regions, download / print
│   ├── lib/
│   │   ├── geometry.ts       # Move / resize / draw / snapping math (unit tested)
│   │   ├── useRegions.ts     # Region state, persisted in localStorage
│   │   └── files.ts          # Download and 4×6 print helpers
│   ├── index.css             # Styles (CSS variables, no UI framework)
│   ├── index.tsx             # Application entry point
│   └── setupTests.ts         # Test setup (DOM matchers)
├── package.json
├── tsconfig.json
└── vite.config.ts            # Vite, dev proxy and Vitest configuration
```
