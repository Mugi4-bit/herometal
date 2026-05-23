# Hero Metal

Production React + Express website and DXF/SVG nesting interface for a Mongolian metal manufacturing company.

## Run

```bash
npm install
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:8787`

Routes:

- `/` landing website
- `/nesting` DXF nesting system
- `/api/nest` nesting job API
- `/api/quotes` quote API
- `/api/health` service and Deepnest source status

## Deepnest Integration

The requested Jack000/Deepnest source is vendored at:

```text
vendor/Deepnest-master
```

Source: [Jack000/Deepnest](https://github.com/Jack000/Deepnest)

The Express API isolates nesting work behind `server/deepnestEngine.js`. The endpoint uses the Deepnest settings model: free rotations, mirror allowed, nesting in holes enabled, part-part spacing, sheet margin, scrap, timeout, and all-parts-nested stop condition.

Note for native production builds: the original Jack000 package is an Electron/native node-gyp application. On this Windows machine the native install failed because `git` is unavailable and node-gyp could not find a usable Python toolchain. Keeping the source vendored avoids breaking `npm install`; build the native Deepnest addon on a CI or workstation with Git, Python, Visual Studio C++ tools, and the Electron/node-gyp target required by the original project if you want to replace the JS adapter with the native C-backed worker.

## Features

- Minimal black/white industrial landing page
- Sharp-edged CAD-style UI
- Uploaded company images under `public/images`
- Separate `/nesting` software page
- Multiple DXF/SVG file upload
- Quantity editing per part
- Material thickness, dimensions, and type settings
- Price table from 1 mm to 20 mm
- Material area, used area, scrap, total sheets, cutting cost, and final price
- Technical SVG CAD preview with sheet dimensions

## Netlify

Static deployment:

```bash
npm run build
```

Deploy the `dist` folder. `netlify.toml` routes `/api/quotes` and `/api/nest` to Netlify Functions. For large production DXF batches, a persistent Node worker is still recommended because nesting jobs are CPU-bound and may exceed serverless duration limits.

## Images

Images are copied to:

```text
public/images/stainless-rounds.jpg
public/images/fabrication.jpg
public/images/metal-stock.jpg
public/images/plasma-cutting.jpg
public/images/sheet-cutting.jpeg
```
