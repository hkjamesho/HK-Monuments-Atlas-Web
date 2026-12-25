# HK Monuments Atlas Web

Interactive web atlas for exploring 3D models of declared monuments in Hong Kong. The project is a fully static site and includes its 11 optimized models and a local CesiumJS distribution.

## Features

- Select monuments from a map or menu
- Explore locally bundled 3D models in CesiumJS
- Mouse, touch, and keyboard navigation
- No API key, backend, package installation, or external basemap required

## Run locally

Serve the repository over HTTP; do not open `index.html` through `file://` because browsers restrict asset requests from local files.

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Open <http://127.0.0.1:8080/>.

## Publish with GitHub Pages

1. Push this project to a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Set **Build and deployment → Source** to **GitHub Actions**.
4. Run the included **Deploy static site to GitHub Pages** workflow from the Actions tab, or push to `main`.

Keep `vendor/`, `models/`, and the root data files together. When publishing on another static host, configure `.wasm` responses as `application/wasm` and `.b3dm` responses as `application/octet-stream`.

## Publish with Railway

From the repository root, deploy the static site as a Railway Website service:

```bash
railway up --website --new --name HK-Monuments-Atlas-Web --message "Release v1.0.0"
```

Railway serves the root `index.html` and bundled assets directly from its edge network. No build command, backend, or environment variables are required.

## Project contents

- `index.html` and `style.css` — page structure and styling
- `viewer.js` — monument selection and Cesium viewer behavior
- `catalog.json`, `hong-kong.json`, and `catalog.wfs.xml` — local atlas data
- `models/` — 11 optimized 3D monument models
- `vendor/` — bundled CesiumJS renderer and assets
- `MODEL-SIZES.csv` — per-model size information
- `MODEL-SOURCES.txt` — source references and provenance

## Controls

- Drag to rotate the model
- Scroll, pinch, or use `+` / `−` to zoom
- With the model focused, use arrow keys to rotate and `+` / `−` to zoom
- The 3D view does not pan
- A WebGL 2-capable browser is required

## Data and asset credits

Models: CSDI 3D Models of Declared Monuments, Development Bureau (Works Branch), Hong Kong SAR Government. The bundled WFS snapshot identifies the `csdi:amo` layer. Map outline: Natural Earth. Renderer: CesiumJS (see `vendor/LICENSE.md`). Optimization: meshoptimizer/gltfpack.

The web model assets total approximately 116.1 MB. Surface detail is reduced compared with the original 2.89 GB source archives. See `MODEL-SIZES.csv` for details.

Source dataset: <https://portal.csdi.gov.hk/csdi-webpage/dataset/devb_wb_rcd_1733193340715_2375>
