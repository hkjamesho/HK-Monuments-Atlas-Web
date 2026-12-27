# HK Monuments Atlas Web

Interactive web atlas for exploring 3D models of declared monuments in Hong Kong. The project is a fully static site and includes its 11 optimized models and a local CesiumJS distribution.

## Demo

[![HK Monuments Atlas Web demo](docs/demo.png)](https://hkmonumentsweb-production.up.railway.app/)

## Project Background

This atlas makes CSDI 3D models of 11 Hong Kong declared monuments easier to explore in a normal browser. The original model archives total approximately 2.89 GB; the web collection reduces that to 161 MB through mesh simplification, compressed geometry, WebP textures, and on-demand 3D Tiles loading.

The optimized models support public education and virtual exploration, but they are not substitutes for the original high-resolution files used in conservation research or measurement. See the HK GeoTiles article [3D scanning declared monuments](https://hkgeotiles.com/blog/declared-monuments-3dscan) for the optimization workflow and scope.

## Related Links

- [Live demo](https://hkmonumentsweb-production.up.railway.app/)
- [HK GeoTiles background article](https://hkgeotiles.com/blog/declared-monuments-3dscan)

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

From the repository root, deploy the static site to a standard Railway service:

```bash
railway up --service HKMonumentsWeb --message "Release v1.0.1"
```

The included `Caddyfile` serves the bundled assets and configures the Content Security Policy required by Cesium's WebAssembly decoders. Railway Website services are unsuitable because their 25 MB per-file limit is below the size of one bundled model.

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

The web model assets total approximately 161 MB. Surface detail is reduced compared with the original 2.89 GB source archives. See `MODEL-SIZES.csv` for details.

Source dataset: <https://portal.csdi.gov.hk/csdi-webpage/dataset/devb_wb_rcd_1733193340715_2375>
