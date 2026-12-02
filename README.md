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

- Shows the version of the connected MLLabelParser API
- Uploads a label PDF and downloads the cropped label as a PNG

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
│   ├── containers/
│   │   └── file_form.tsx     # Upload form and API calls
│   ├── index.tsx             # Application entry point
│   └── setupTests.ts         # Test setup (DOM matchers)
├── package.json
├── tsconfig.json
└── vite.config.ts            # Vite, dev proxy and Vitest configuration
```
