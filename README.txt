DECLARED MONUMENTS OF HONG KONG — WEB EDITION

All 11 models are in models/. This is a static website; no API, Rust app,
Python runtime on the host, external basemap, model downloader, or key is
needed. The viewer requests only the selected monument.

PUBLISH: Extract the ZIP, then upload the contents of this folder to an
HTTPS static site with index.html at the site root (or in a subfolder).
Keep vendor/, models/, and the other files together. Do not rename their
contents. Serve .wasm as application/wasm and .b3dm as application/octet-stream.

LOCAL TEST: Serve the extracted folder. For example, if you have Python 3,
open Terminal in this folder and run:
    python3 -m http.server 8080 --bind 127.0.0.1
Then visit http://127.0.0.1:8080/. Do not double-click index.html; browsers
restrict the asset requests from a file:// page.

CONTROL: Select a numbered pin or use the menu. Drag to rotate. Scroll,
pinch or click + / − to zoom. With keyboard focus in the model use arrow
keys, + and −. The 3D view does not pan. A WebGL 2-capable browser is required.

MODEL SIZE: 2.89 GB of official source ZIPs → 116.1 MB of web model assets.
Ten models are simplified and use WebP textures, quantized vertices and
meshoptimizer compression. The lighthouse already uses Draco and WebP,
so its source tiles are retained. Fine surface detail is reduced compared
with the originals. These figures exclude the viewer and renderer. See
MODEL-SIZES.csv for a per-model breakdown.

SOURCE: CSDI 3D Models of Declared Monuments, Development Bureau (Works
Branch), Hong Kong SAR Government. WFS layer csdi:amo; snapshot bundled as
catalog.wfs.xml. Outline from public-domain Natural Earth. Renderer:
CesiumJS (see vendor/LICENSE.md). Optimization: meshoptimizer/gltfpack.
https://portal.csdi.gov.hk/csdi-webpage/dataset/devb_wb_rcd_1733193340715_2375
