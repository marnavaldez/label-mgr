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
- [Create React App](https://create-react-app.dev/) (`react-scripts`) for the build tooling

## Requirements

- [Node.js](https://nodejs.org/) (LTS recommended)
- [Yarn](https://classic.yarnpkg.com/) 1.x
- A running instance of the [MLLabelParser](https://github.com/marnavaldez/MLLabelParser) API

## Getting started

1. **Start the backend.** Follow the MLLabelParser README to run the API on
   `http://localhost:8000`.

2. **Install dependencies and start the frontend.**

   ```bash
   git clone git@github.com:marnavaldez/label-mgr.git
   cd label-mgr
   yarn install
   yarn start
   ```

3. Open <http://localhost:3000>.

During development, requests to `/api/*` are proxied to the API (see `src/setupProxy.js`),
so no CORS configuration is required. The target defaults to `http://localhost:8000`; to point
at a different API, set `API_URL`:

```bash
API_URL=http://192.168.1.50:8000 yarn start
```

## Available scripts

| Command | Description |
| --- | --- |
| `yarn start` | Runs the app in development mode at <http://localhost:3000> with hot reload |
| `yarn test` | Runs the test suite in interactive watch mode |
| `yarn build` | Creates an optimized production build in `build/` |

## Project structure

```text
.
├── public/                   # Static assets and HTML template
├── src/
│   ├── App.tsx               # Root component; sets up the TanStack Query client
│   ├── containers/
│   │   └── file_form.tsx     # Upload form and API calls
│   ├── index.tsx             # Application entry point
│   └── setupProxy.js         # Dev-server proxy for /api requests
├── package.json
└── tsconfig.json
```
