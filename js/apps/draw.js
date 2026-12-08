const MAX_SIDE = 4096;
const TILE_SPAN = 3;

const undoIcon = `
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M9 14 4 9l5-5"></path>
    <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"></path>
  </svg>
`;

const eraserIcon = `
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
    <path d="M4 15.5 11.2 8l5.3 5.3-6.2 6.2H4V15.5z"></path>
    <path d="M9 20h11" stroke-linecap="round"></path>
  </svg>
`;

export function mountDraw(root) {
  root.innerHTML = `
    <section class="draw" data-draw>
      <div class="draw-bar">
        <div>
          <h1 class="draw-title">Draw on image</h1>
          <p class="lede">Paint whole pixels on a picture, then save the updated image.</p>
          <p class="meta">No image loaded</p>
          <p class="alert" role="alert" hidden></p>
        </div>
        <div class="draw-actions">
          <button type="button" class="btn" data-action="browse">Open image</button>
          <button type="button" class="btn" data-action="sample">Use sample</button>
          <button type="button" class="btn primary" data-action="save" disabled>Save PNG</button>
        </div>
      </div>
      <div class="toolbar">
        <button type="button" class="tool" data-action="pen" aria-pressed="true" aria-label="Pen" title="Pen">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
            <path d="M4 20l4.2-1.1L19 8.1 15.9 5 5.1 15.8 4 20z"></path>
            <path d="M13.8 7.1l3.1 3.1"></path>
          </svg>
        </button>
        <button type="button" class="tool" data-action="eraser" aria-pressed="false" aria-label="Eraser" title="Eraser">${eraserIcon}</button>
        <span class="sep" aria-hidden="true"></span>
        <div class="field">
          Color
          <input type="color" value="#d4532b" aria-label="Ink color">
          <button type="button" class="tool" data-action="pick" aria-pressed="false" aria-label="Copy color from the image" title="Copy color from the image">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="m2 22 1-1h3l9-9"></path>
              <path d="M3 21v-3l9-9"></path>
              <path d="m15 6 3-3a2.1 2.1 0 0 1 3 3l-3 3"></path>
              <path d="m14 7 3 3"></path>
            </svg>
          </button>
        </div>
        <div class="field">
          Shade
          <button type="button" class="tool wide" data-action="darker" aria-label="Darker" title="Darker" disabled>Darker</button>
          <input class="shade-range" type="range" min="0" max="100" value="50" step="1" aria-label="Shade from darker to brighter">
          <button type="button" class="tool wide" data-action="brighter" aria-label="Brighter" title="Brighter" disabled>Brighter</button>
        </div>
        <label class="field">Pixels
          <input class="size-range" type="range" min="1" max="32" value="1" step="1" aria-label="Brush size in pixels">
          <span class="size-readout">1 px</span>
        </label>
        <span class="sep" aria-hidden="true"></span>
        <button type="button" class="tool" data-action="zoom-out" aria-label="Zoom out" title="Zoom out" disabled>−</button>
        <span class="zoom-readout" title="Ctrl+scroll to zoom">Fit</span>
        <button type="button" class="tool" data-action="zoom-in" aria-label="Zoom in" title="Zoom in" disabled>+</button>
        <button type="button" class="tool wide" data-action="zoom-fit" disabled>Fit</button>
        <button type="button" class="tool wide" data-action="tile" aria-pressed="false" aria-label="Tile mode" title="Repeat the image in a 3×3 grid so you can see how the edges meet" disabled>Tile</button>
        <span class="sep" aria-hidden="true"></span>
        <button type="button" class="tool" data-action="undo" aria-label="Undo" title="Undo (Ctrl+Z)" disabled>${undoIcon}</button>
        <button type="button" class="tool redo" data-action="redo" aria-label="Redo" title="Redo (Ctrl+Shift+Z)" disabled>${undoIcon}</button>
        <button type="button" class="tool wide" data-action="clear" disabled>Clear</button>
      </div>
      <div class="stage-shell">
      <div class="stage">
        <div class="empty">
          <p class="empty-title">Drop an image to start</p>
          <p class="empty-copy">PNG, JPG, WEBP, or GIF. Each mark covers whole pixels and stays in this browser until you save.</p>
          <div class="empty-actions">
            <button type="button" class="btn primary" data-action="browse">Open image</button>
            <button type="button" class="btn" data-action="sample">Use sample</button>
          </div>
        </div>
        <div class="canvas-frame" hidden>
          <div class="tile-grid">
            <canvas class="tile-copy" style="grid-area: 1 / 1" aria-hidden="true"></canvas>
            <canvas class="tile-copy" style="grid-area: 1 / 2" aria-hidden="true"></canvas>
            <canvas class="tile-copy" style="grid-area: 1 / 3" aria-hidden="true"></canvas>
            <canvas class="tile-copy" style="grid-area: 2 / 1" aria-hidden="true"></canvas>
            <div class="canvas-wrap">
              <canvas class="base"></canvas>
              <canvas class="ink" aria-label="Drawing surface"></canvas>
              <canvas class="veil" hidden aria-hidden="true"></canvas>
              <div class="pixel-grid" hidden></div>
            </div>
            <canvas class="tile-copy" style="grid-area: 2 / 3" aria-hidden="true"></canvas>
            <canvas class="tile-copy" style="grid-area: 3 / 1" aria-hidden="true"></canvas>
            <canvas class="tile-copy" style="grid-area: 3 / 2" aria-hidden="true"></canvas>
            <canvas class="tile-copy" style="grid-area: 3 / 3" aria-hidden="true"></canvas>
          </div>
        </div>
      </div>
      <button type="button" class="undo-hint" data-action="undo" disabled>
        <kbd>Ctrl</kbd><kbd>Z</kbd>
        <span>Undo</span>
      </button>
      <button type="button" class="block-status" data-action="block" aria-pressed="false" title="Draw only on pixels that already have color">
        <kbd>Ctrl</kbd><kbd>Alt</kbd><kbd>B</kbd>
        <span class="block-status-label">Transparent block off</span>
      </button>
      </div>
      <div class="brush-preview" hidden></div>
      <input type="file" accept="image/*" hidden>
    </section>
  `;

  const meta = root.querySelector(".meta");
  const alertEl = root.querySelector(".alert");
  const fileInput = root.querySelector('input[type="file"]');
  const stage = root.querySelector(".stage");
  const empty = root.querySelector(".empty");
  const frame = root.querySelector(".canvas-frame");
  const tileGrid = root.querySelector(".tile-grid");
  const tileCopies = [...root.querySelectorAll(".tile-copy")];
  const wrap = root.querySelector(".canvas-wrap");
  const grid = root.querySelector(".pixel-grid");
  const base = root.querySelector(".base");
  const ink = root.querySelector(".ink");
  const veil = root.querySelector(".veil");
  const preview = root.querySelector(".brush-preview");
  const colorInput = root.querySelector('input[type="color"]');
  const shadeInput = root.querySelector(".shade-range");
  const darkerBtn = root.querySelector('[data-action="darker"]');
  const brighterBtn = root.querySelector('[data-action="brighter"]');
  const sizeInput = root.querySelector(".size-range");
  const sizeReadout = root.querySelector(".size-readout");
  const penBtn = root.querySelector('[data-action="pen"]');
  const eraserBtn = root.querySelector('[data-action="eraser"]');
  const pickBtn = root.querySelector('[data-action="pick"]');
  const undoButtons = root.querySelectorAll('[data-action="undo"]');
  const redoBtn = root.querySelector('[data-action="redo"]');
  const clearBtn = root.querySelector('[data-action="clear"]');
  const blockStatus = root.querySelector(".block-status");
  const blockLabel = root.querySelector(".block-status-label");
  const saveBtn = root.querySelector('[data-action="save"]');
  const zoomOutBtn = root.querySelector('[data-action="zoom-out"]');
  const zoomInBtn = root.querySelector('[data-action="zoom-in"]');
  const zoomFitBtn = root.querySelector('[data-action="zoom-fit"]');
  const tileBtn = root.querySelector('[data-action="tile"]');
  const zoomReadout = root.querySelector(".zoom-readout");
  const baseCtx = base.getContext("2d");
  const inkCtx = ink.getContext("2d");

  let tool = "pen";
  let shadeHue = 0;
  let shadeSat = 0;
  let blockTransparent = false;
  let baseAlpha = null;
  let strokes = [];
  let undone = [];
  let current = null;
  let pointerId = null;
  let ready = false;
  let fileName = "";
  let scaledNote = "";
  let zoom = 1;
  let zoomMode = "fit";
  let tileMode = false;
  let tileFrame = 0;
  let disposed = false;
  let loadToken = 0;
  let pendingUrl = null;

  const resizeObserver = new ResizeObserver(() => layout());
  resizeObserver.observe(stage);

  function setAlert(message) {
    alertEl.hidden = !message;
    alertEl.textContent = message || "";
  }

  function describe() {
    if (!ready) return "No image loaded";
    const marks = strokes.length === 1 ? "1 mark" : `${strokes.length} marks`;
    const scaled = scaledNote ? ` · ${scaledNote}` : "";
    const tiled = tileMode ? " · 3×3 tile" : "";
    return `${fileName} · ${base.width}×${base.height}${scaled} · ${marks}${tiled}`;
  }

  function applyTileMode() {
    const on = tileMode && ready;
    frame.classList.toggle("is-tiled", on);
    tileGrid.classList.toggle("is-pick", on && tool === "pick");
  }

  function sync() {
    const locked = !ready;
    penBtn.setAttribute("aria-pressed", String(tool === "pen"));
    eraserBtn.setAttribute("aria-pressed", String(tool === "eraser"));
    pickBtn.setAttribute("aria-pressed", String(tool === "pick"));
    penBtn.disabled = locked;
    eraserBtn.disabled = locked;
    pickBtn.disabled = locked;
    ink.classList.toggle("is-pick", tool === "pick");
    colorInput.disabled = locked;
    shadeInput.disabled = locked;
    darkerBtn.disabled = locked || Number(shadeInput.value) <= 0;
    brighterBtn.disabled = locked || Number(shadeInput.value) >= 100;
    sizeInput.disabled = locked;
    const canUndo = locked || strokes.length === 0;
    undoButtons.forEach((button) => {
      button.disabled = canUndo;
    });
    redoBtn.disabled = locked || undone.length === 0;
    clearBtn.disabled = locked || strokes.length === 0;
    saveBtn.disabled = locked;
    blockStatus.setAttribute("aria-pressed", String(blockTransparent));
    blockLabel.textContent = blockTransparent ? "Transparent block on" : "Transparent block off";
    blockStatus.classList.toggle("is-on", blockTransparent);
    zoomOutBtn.disabled = locked || !canZoomOut();
    zoomInBtn.disabled = locked || !canZoomIn();
    zoomFitBtn.disabled = locked;
    tileBtn.disabled = locked;
    tileBtn.setAttribute("aria-pressed", String(tileMode));
    applyTileMode();
    sizeReadout.textContent = `${sizeInput.value} px`;
    zoomReadout.textContent = zoomLabel();
    meta.textContent = describe();
  }

  const zoomSteps = [0.25, 0.5, 1, 2, 3, 4, 6, 8, 12, 16];

  function canZoomIn() {
    return zoomSteps.some((step) => step > zoom * 1.01);
  }

  function canZoomOut() {
    return zoomSteps.some((step) => step < zoom * 0.99);
  }

  function zoomLabel() {
    if (!ready) return "Fit";
    if (zoom >= 1 && Math.abs(zoom - Math.round(zoom)) < 0.01) return `${Math.round(zoom)}×`;
    return `${Math.round(zoom * 100)}%`;
  }

  function viewSpan() {
    return tileMode ? TILE_SPAN : 1;
  }

  function fitScale() {
    const pad = 56;
    const maxW = Math.max(1, stage.clientWidth - pad);
    const maxH = Math.max(1, stage.clientHeight - pad);
    const span = viewSpan();
    return Math.min(maxW / (base.width * span), maxH / (base.height * span));
  }

  function preferredZoom() {
    const fit = fitScale();
    if (fit >= 1) return Math.max(1, Math.floor(fit));
    return fit;
  }

  function layout() {
    if (!ready) return;
    if (zoomMode === "fit") zoom = preferredZoom();
    const tileW = Math.max(1, Math.round(base.width * zoom));
    const tileH = Math.max(1, Math.round(base.height * zoom));
    wrap.style.width = `${tileW}px`;
    wrap.style.height = `${tileH}px`;
    for (const copy of tileCopies) {
      copy.style.width = `${tileW}px`;
      copy.style.height = `${tileH}px`;
    }
    const pixelScreen = tileW / base.width;
    const showGrid = pixelScreen >= 6;
    grid.hidden = tileMode || !showGrid;
    tileGrid.classList.toggle("show-grid", tileMode && showGrid);
    const pixel = `${pixelScreen}px`;
    grid.style.setProperty("--pixel", pixel);
    tileGrid.style.setProperty("--pixel", pixel);
  }

  function viewSize() {
    const span = viewSpan();
    return { width: base.width * span, height: base.height * span };
  }

  function viewSurface() {
    return tileMode ? tileGrid : ink;
  }

  function imagePoint(event) {
    const surface = viewSurface();
    const rect = surface.getBoundingClientRect();
    const size = viewSize();
    const scaleX = rect.width ? size.width / rect.width : 1;
    const scaleY = rect.height ? size.height / rect.height : 1;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function viewPixelAt(event) {
    const point = imagePoint(event);
    const size = viewSize();
    return {
      x: Math.min(size.width - 1, Math.max(0, Math.floor(point.x))),
      y: Math.min(size.height - 1, Math.max(0, Math.floor(point.y))),
    };
  }

  function mod(value, span) {
    return ((value % span) + span) % span;
  }

  function toImagePixel(pixel) {
    if (!tileMode) return pixel;
    return {
      x: mod(pixel.x, base.width),
      y: mod(pixel.y, base.height),
    };
  }

  function brushSize() {
    return Math.max(1, Math.round(Number(sizeInput.value)));
  }

  function pixelAt(event) {
    return toImagePixel(viewPixelAt(event));
  }

  function linePixels(x0, y0, x1, y1) {
    const pixels = [];
    let x = x0;
    let y = y0;
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let error = dx - dy;
    while (true) {
      pixels.push({ x, y });
      if (x === x1 && y === y1) break;
      const doubled = error * 2;
      if (doubled > -dy) {
        error -= dy;
        x += sx;
      }
      if (doubled < dx) {
        error += dx;
        y += sy;
      }
    }
    return pixels;
  }

  function channelHex(value) {
    return Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, "0");
  }

  function hexToRgb(hex) {
    const value = hex.slice(1);
    return [
      parseInt(value.slice(0, 2), 16),
      parseInt(value.slice(2, 4), 16),
      parseInt(value.slice(4, 6), 16),
    ];
  }

  function rgbToHsl(r, g, b) {
    const red = r / 255;
    const green = g / 255;
    const blue = b / 255;
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const lightness = (max + min) / 2;
    if (max === min) return { h: shadeHue, s: 0, l: lightness };
    const delta = max - min;
    const saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    let hue;
    if (max === red) hue = (green - blue) / delta + (green < blue ? 6 : 0);
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
    return { h: hue / 6, s: saturation, l: lightness };
  }

  function hslToRgb(h, s, l) {
    if (s === 0) {
      const gray = l * 255;
      return [gray, gray, gray];
    }
    const hue = (p, q, t) => {
      let channel = t;
      if (channel < 0) channel += 1;
      if (channel > 1) channel -= 1;
      if (channel < 1 / 6) return p + (q - p) * 6 * channel;
      if (channel < 1 / 2) return q;
      if (channel < 2 / 3) return p + (q - p) * (2 / 3 - channel) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    return [hue(p, q, h + 1 / 3) * 255, hue(p, q, h) * 255, hue(p, q, h - 1 / 3) * 255];
  }

  function rememberShade(hex) {
    const [r, g, b] = hexToRgb(hex);
    const hsl = rgbToHsl(r, g, b);
    shadeHue = hsl.h;
    shadeSat = hsl.s;
    shadeInput.value = String(Math.round(hsl.l * 100));
  }

  function applyShade(lightness) {
    const [r, g, b] = hslToRgb(shadeHue, shadeSat, lightness / 100);
    colorInput.value = `#${channelHex(r)}${channelHex(g)}${channelHex(b)}`;
  }

  function stepShade(delta) {
    const next = Math.max(0, Math.min(100, Number(shadeInput.value) + delta));
    shadeInput.value = String(next);
    applyShade(next);
    sync();
  }

  function sampleColor(pixel) {
    const inkPixel = inkCtx.getImageData(pixel.x, pixel.y, 1, 1).data;
    const basePixel = baseCtx.getImageData(pixel.x, pixel.y, 1, 1).data;
    const inkAlpha = inkPixel[3] / 255;
    const baseAlpha = basePixel[3] / 255;
    const alpha = inkAlpha + baseAlpha * (1 - inkAlpha);
    if (alpha === 0) return null;
    const mix = (index) => Math.round((inkPixel[index] * inkAlpha + basePixel[index] * baseAlpha * (1 - inkAlpha)) / alpha);
    return `#${channelHex(mix(0))}${channelHex(mix(1))}${channelHex(mix(2))}`;
  }

  function copyColor(pixel) {
    const hex = sampleColor(pixel);
    if (!hex) {
      setAlert("That pixel is transparent.");
      return false;
    }
    colorInput.value = hex;
    rememberShade(hex);
    setAlert("");
    return true;
  }

  function captureBaseAlpha() {
    const data = baseCtx.getImageData(0, 0, base.width, base.height).data;
    baseAlpha = new Uint8Array(base.width * base.height);
    for (let index = 0; index < baseAlpha.length; index += 1) {
      baseAlpha[index] = data[index * 4 + 3];
    }
  }

  function pixelFilled(x, y, inkData, originX, originY, width) {
    if (x < 0 || y < 0 || x >= ink.width || y >= ink.height) return false;
    const inkAlpha = inkData[((y - originY) * width + (x - originX)) * 4 + 3];
    return inkAlpha > 0 || baseAlpha[y * ink.width + x] > 0;
  }

  function paintBrush(ctx, originX, originY, size, strokeTool, color, protect) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (strokeTool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "#000";
      ctx.fillRect(originX, originY, size, size);
    } else if (protect) {
      const x0 = Math.max(0, originX);
      const y0 = Math.max(0, originY);
      const x1 = Math.min(ink.width, originX + size);
      const y1 = Math.min(ink.height, originY + size);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = color;
      if (x0 < x1 && y0 < y1) {
        const regionWidth = x1 - x0;
        const inkData = inkCtx.getImageData(x0, y0, regionWidth, y1 - y0).data;
        for (let y = y0; y < y1; y += 1) {
          for (let x = x0; x < x1; x += 1) {
            if (pixelFilled(x, y, inkData, x0, y0, regionWidth)) ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = color;
      ctx.fillRect(originX, originY, size, size);
    }
    ctx.restore();
  }

  function plot(ctx, pixel, size, strokeTool, color, protect, wrap) {
    const originX = pixel.x - Math.floor((size - 1) / 2);
    const originY = pixel.y - Math.floor((size - 1) / 2);
    if (!wrap) {
      paintBrush(ctx, originX, originY, size, strokeTool, color, protect);
      return;
    }
    const offsetsX = [0];
    const offsetsY = [0];
    if (originX < 0) offsetsX.push(ink.width);
    if (originX + size > ink.width) offsetsX.push(-ink.width);
    if (originY < 0) offsetsY.push(ink.height);
    if (originY + size > ink.height) offsetsY.push(-ink.height);
    for (const offsetX of offsetsX) {
      for (const offsetY of offsetsY) {
        paintBrush(ctx, originX + offsetX, originY + offsetY, size, strokeTool, color, protect);
      }
    }
  }

  function paintStroke(ctx, stroke) {
    for (const pixel of stroke.points) {
      plot(ctx, pixel, stroke.size, stroke.tool, stroke.color, stroke.protect, stroke.wrap);
    }
  }

  function paintPixels(pixels, stroke) {
    for (const pixel of pixels) {
      plot(inkCtx, pixel, stroke.size, stroke.tool, stroke.color, stroke.protect, stroke.wrap);
    }
    scheduleTiles();
  }

  function paintTileCopies() {
    if (!tileMode || !ready) return;
    for (const copy of tileCopies) {
      if (copy.width !== base.width || copy.height !== base.height) {
        copy.width = base.width;
        copy.height = base.height;
      }
      const ctx = copy.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, copy.width, copy.height);
      ctx.drawImage(base, 0, 0);
      ctx.drawImage(ink, 0, 0);
      if (!veil.hidden) ctx.drawImage(veil, 0, 0);
    }
  }

  function scheduleTiles() {
    if (!tileMode || !ready || tileFrame) return;
    tileFrame = requestAnimationFrame(() => {
      tileFrame = 0;
      if (!disposed) paintTileCopies();
    });
  }

  function paintVeil() {
    if (!ready || !blockTransparent || !baseAlpha) {
      veil.hidden = true;
      return;
    }
    if (veil.width !== ink.width || veil.height !== ink.height) {
      veil.width = ink.width;
      veil.height = ink.height;
    }
    const ctx = veil.getContext("2d");
    const image = ctx.createImageData(ink.width, ink.height);
    const inkData = inkCtx.getImageData(0, 0, ink.width, ink.height).data;
    const pixels = image.data;
    for (let index = 0; index < baseAlpha.length; index += 1) {
      if (inkData[index * 4 + 3] === 0 && baseAlpha[index] === 0) {
        const offset = index * 4;
        pixels[offset] = 72;
        pixels[offset + 1] = 76;
        pixels[offset + 2] = 84;
        pixels[offset + 3] = 108;
      }
    }
    ctx.putImageData(image, 0, 0);
    veil.hidden = false;
  }

  function redraw() {
    inkCtx.clearRect(0, 0, ink.width, ink.height);
    for (const stroke of strokes) paintStroke(inkCtx, stroke);
    if (current) paintStroke(inkCtx, current);
    paintVeil();
    paintTileCopies();
  }

  function toggleBlock() {
    blockTransparent = !blockTransparent;
    paintVeil();
    paintTileCopies();
    sync();
  }

  function revealCenter() {
    const stageRect = stage.getBoundingClientRect();
    const rect = wrap.getBoundingClientRect();
    stage.scrollLeft += rect.left + rect.width / 2 - (stageRect.left + stageRect.width / 2);
    stage.scrollTop += rect.top + rect.height / 2 - (stageRect.top + stageRect.height / 2);
  }

  function toggleTile() {
    if (!ready) return;
    tileMode = !tileMode;
    preview.hidden = true;
    applyTileMode();
    layout();
    paintTileCopies();
    revealCenter();
    sync();
  }

  function setBitmap(source, width, height, name, note) {
    base.width = width;
    base.height = height;
    ink.width = width;
    ink.height = height;
    baseCtx.imageSmoothingEnabled = false;
    inkCtx.imageSmoothingEnabled = false;
    baseCtx.clearRect(0, 0, width, height);
    baseCtx.drawImage(source, 0, 0, width, height);
    captureBaseAlpha();
    fileName = name;
    scaledNote = note;
    strokes = [];
    undone = [];
    current = null;
    ready = true;
    zoomMode = "fit";
    paintVeil();
    empty.hidden = true;
    frame.hidden = false;
    setAlert("");
    layout();
    paintTileCopies();
    sync();
  }

  function confirmReplace() {
    if (!strokes.length) return true;
    return window.confirm("Replace this image? The drawing on it will be cleared.");
  }

  function isImageFile(file) {
    if (file.type.startsWith("image/")) return true;
    return /\.(png|jpe?g|gif|webp|bmp|avif|svg)$/i.test(file.name);
  }

  function loadFile(file) {
    if (!file) return;
    if (!isImageFile(file)) {
      setAlert("Choose a PNG, JPG, WEBP, GIF, or similar image.");
      return;
    }
    if (!confirmReplace()) return;
    if (pendingUrl) {
      URL.revokeObjectURL(pendingUrl);
      pendingUrl = null;
    }
    const url = URL.createObjectURL(file);
    pendingUrl = url;
    const token = ++loadToken;
    const img = new Image();
    img.onload = () => {
      if (pendingUrl === url) {
        URL.revokeObjectURL(url);
        pendingUrl = null;
      }
      if (disposed || token !== loadToken) return;
      const naturalWidth = img.naturalWidth;
      const naturalHeight = img.naturalHeight;
      if (!naturalWidth || !naturalHeight) {
        setAlert("That image has no pixels to draw on.");
        return;
      }
      const fit = Math.min(1, MAX_SIDE / Math.max(naturalWidth, naturalHeight));
      const width = Math.max(1, Math.round(naturalWidth * fit));
      const height = Math.max(1, Math.round(naturalHeight * fit));
      const note = fit < 1 ? `scaled down from ${naturalWidth}×${naturalHeight}` : "";
      setBitmap(img, width, height, file.name, note);
    };
    img.onerror = () => {
      if (pendingUrl === url) {
        URL.revokeObjectURL(url);
        pendingUrl = null;
      }
      if (disposed || token !== loadToken) return;
      setAlert("Could not open that image.");
    };
    img.src = url;
  }

  function paintSample(ctx, width, height) {
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#7eb4d6";
    ctx.fillRect(0, 0, width, 28);
    ctx.fillStyle = "#8aaa78";
    ctx.fillRect(0, 28, width, height - 28);
    ctx.fillStyle = "#5d7a52";
    ctx.fillRect(0, 44, width, height - 44);
    ctx.fillStyle = "#f4efe4";
    ctx.fillRect(70, 8, 8, 8);
    ctx.fillStyle = "#3e5840";
    ctx.fillRect(20, 36, 2, 12);
    ctx.fillRect(16, 28, 10, 10);
    ctx.fillStyle = "#d9c7a4";
    ctx.fillRect(46, 50, 6, 14);
    ctx.fillRect(48, 46, 2, 4);
    ctx.clearRect(0, 0, 8, 8);
  }

  function useSample() {
    if (!confirmReplace()) return;
    const width = 96;
    const height = 64;
    const sample = document.createElement("canvas");
    sample.width = width;
    sample.height = height;
    paintSample(sample.getContext("2d"), width, height);
    setBitmap(sample, width, height, "sample.png", "");
  }

  function undo() {
    if (!strokes.length) return;
    undone.push(strokes.pop());
    redraw();
    sync();
  }

  function redo() {
    if (!undone.length) return;
    strokes.push(undone.pop());
    redraw();
    sync();
  }

  function clearDrawing() {
    if (!strokes.length) return;
    if (!window.confirm("Clear all drawing on this image?")) return;
    strokes = [];
    undone = [];
    current = null;
    redraw();
    sync();
  }

  function markedName(name) {
    const clean = name.replace(/[\\/:*?"<>|]+/g, "").trim() || "image";
    const dot = clean.lastIndexOf(".");
    const stem = dot > 0 ? clean.slice(0, dot) : clean;
    return `${stem}-marked.png`;
  }

  function save() {
    if (!ready) return;
    const out = document.createElement("canvas");
    out.width = base.width;
    out.height = base.height;
    const ctx = out.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(base, 0, 0);
    ctx.drawImage(ink, 0, 0);
    out.toBlob((blob) => {
      if (!blob || disposed) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = markedName(fileName);
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }, "image/png");
  }

  function placePreview(event) {
    if (!event || event.pointerType === "touch" || !ready) {
      preview.hidden = true;
      return;
    }
    const surface = viewSurface();
    const rect = surface.getBoundingClientRect();
    const size = viewSize();
    if (!rect.width || !rect.height) {
      preview.hidden = true;
      return;
    }
    const scaleX = rect.width / size.width;
    const scaleY = rect.height / size.height;
    const pixel = viewPixelAt(event);
    const picking = tool === "pick" || event.altKey;
    const brush = picking ? 1 : brushSize();
    const originX = pixel.x - Math.floor((brush - 1) / 2);
    const originY = pixel.y - Math.floor((brush - 1) / 2);
    preview.hidden = false;
    preview.classList.toggle("is-pick", picking);
    preview.classList.toggle("is-eraser", !picking && tool === "eraser");
    preview.style.width = `${brush * scaleX}px`;
    preview.style.height = `${brush * scaleY}px`;
    preview.style.left = `${rect.left + originX * scaleX}px`;
    preview.style.top = `${rect.top + originY * scaleY}px`;
  }

  function zoomToward(next, clientX, clientY) {
    if (!ready || next === zoom) return;
    const rect = stage.getBoundingClientRect();
    const pointX = clientX ?? rect.left + rect.width / 2;
    const pointY = clientY ?? rect.top + rect.height / 2;
    const before = viewSurface().getBoundingClientRect();
    const relX = before.width ? (pointX - before.left) / before.width : 0.5;
    const relY = before.height ? (pointY - before.top) / before.height : 0.5;
    zoomMode = "manual";
    zoom = next;
    layout();
    const after = viewSurface().getBoundingClientRect();
    stage.scrollLeft += after.left + relX * after.width - pointX;
    stage.scrollTop += after.top + relY * after.height - pointY;
    preview.hidden = true;
    sync();
  }

  function stepZoom(direction, clientX, clientY) {
    const next = direction > 0
      ? zoomSteps.find((step) => step > zoom * 1.01)
      : [...zoomSteps].reverse().find((step) => step < zoom * 0.99);
    if (next) zoomToward(next, clientX, clientY);
  }

  function onPointerDown(event) {
    if (!ready || event.button !== 0 || current) return;
    event.preventDefault();
    const pixel = pixelAt(event);
    if (tool === "pick" || event.altKey) {
      if (copyColor(pixel) && tool === "pick") {
        tool = "pen";
        sync();
      }
      placePreview(event);
      return;
    }
    pointerId = event.pointerId;
    try {
      tileGrid.setPointerCapture(event.pointerId);
    } catch {
      // The stroke still ends on pointerup if the pointer is already gone.
    }
    current = {
      tool,
      color: colorInput.value,
      size: brushSize(),
      protect: blockTransparent,
      wrap: tileMode,
      points: [pixel],
      view: viewPixelAt(event),
    };
    placePreview(event);
    paintPixels([pixel], current);
  }

  function onPointerMove(event) {
    if (event.pointerType !== "touch") placePreview(event);
    if (!current || event.pointerId !== pointerId) return;
    const viewPixel = viewPixelAt(event);
    const last = current.view;
    if (viewPixel.x === last.x && viewPixel.y === last.y) return;
    const added = linePixels(last.x, last.y, viewPixel.x, viewPixel.y).slice(1).map(toImagePixel);
    current.view = viewPixel;
    current.points.push(...added);
    paintPixels(added, current);
  }

  function onPointerUp(event) {
    if (!current || event.pointerId !== pointerId) return;
    delete current.view;
    strokes.push(current);
    current = null;
    pointerId = null;
    undone = [];
    redraw();
    sync();
    if (event.pointerType === "touch") preview.hidden = true;
  }

  function hasFiles(event) {
    const types = event.dataTransfer?.types;
    if (!types) return false;
    return [...types].includes("Files");
  }

  function onDragOver(event) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    stage.classList.add("dragover");
  }

  function onDrop(event) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    stage.classList.remove("dragover");
    loadFile(event.dataTransfer.files?.[0]);
  }

  function onDragEnd() {
    stage.classList.remove("dragover");
  }

  function isTyping(target) {
    const field = target instanceof Element ? target.closest("textarea, input") : null;
    if (!field) return false;
    if (field instanceof HTMLTextAreaElement) return true;
    const type = field.type;
    return type === "text" || type === "search" || type === "email" || type === "url" || type === "password" || type === "number";
  }

  function onKeyDown(event) {
    if (isTyping(event.target)) return;
    const command = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();
    if (command && event.altKey && !event.shiftKey && (key === "b" || event.code === "KeyB")) {
      event.preventDefault();
      toggleBlock();
      return;
    }
    if (!command) return;
    const undoKey = (key === "z" || event.code === "KeyZ") && !event.shiftKey;
    const redoKey = key === "y" || ((key === "z" || event.code === "KeyZ") && event.shiftKey);
    if (undoKey) {
      event.preventDefault();
      undo();
    } else if (redoKey) {
      event.preventDefault();
      redo();
    }
  }

  function onClick(event) {
    const action = event.target.closest("[data-action]")?.dataset.action;
    if (!action) return;
    if (action === "browse") fileInput.click();
    if (action === "sample") useSample();
    if (action === "save") save();
    if (action === "undo") undo();
    if (action === "redo") redo();
    if (action === "clear") clearDrawing();
    if (action === "pen") {
      tool = "pen";
      sync();
    }
    if (action === "eraser") {
      tool = "eraser";
      sync();
    }
    if (action === "pick") {
      tool = "pick";
      sync();
    }
    if (action === "darker") stepShade(-10);
    if (action === "brighter") stepShade(10);
    if (action === "block") toggleBlock();
    if (action === "zoom-in") stepZoom(1);
    if (action === "zoom-out") stepZoom(-1);
    if (action === "zoom-fit") {
      zoomMode = "fit";
      preview.hidden = true;
      layout();
      sync();
    }
    if (action === "tile") toggleTile();
  }

  function onWheel(event) {
    if (!ready || !(event.ctrlKey || event.metaKey)) return;
    event.preventDefault();
    stepZoom(event.deltaY < 0 ? 1 : -1, event.clientX, event.clientY);
  }

  function onFileChange() {
    const file = fileInput.files?.[0];
    fileInput.value = "";
    if (file) loadFile(file);
  }

  root.addEventListener("click", onClick);
  fileInput.addEventListener("change", onFileChange);
  sizeInput.addEventListener("input", sync);
  colorInput.addEventListener("input", () => {
    rememberShade(colorInput.value);
    sync();
  });
  shadeInput.addEventListener("input", () => {
    applyShade(Number(shadeInput.value));
    sync();
  });
  tileGrid.addEventListener("pointerdown", onPointerDown);
  tileGrid.addEventListener("pointermove", onPointerMove);
  tileGrid.addEventListener("pointerup", onPointerUp);
  tileGrid.addEventListener("pointercancel", onPointerUp);
  tileGrid.addEventListener("lostpointercapture", onPointerUp);
  tileGrid.addEventListener("pointerleave", () => {
    if (!current) preview.hidden = true;
  });
  stage.addEventListener("wheel", onWheel, { passive: false });
  stage.addEventListener("scroll", () => {
    preview.hidden = true;
  });
  document.addEventListener("dragover", onDragOver);
  document.addEventListener("drop", onDrop);
  document.addEventListener("dragend", onDragEnd);
  document.addEventListener("keydown", onKeyDown);
  rememberShade(colorInput.value);
  sync();

  return () => {
    disposed = true;
    if (tileFrame) cancelAnimationFrame(tileFrame);
    if (pendingUrl) {
      URL.revokeObjectURL(pendingUrl);
      pendingUrl = null;
    }
    resizeObserver.disconnect();
    document.removeEventListener("dragover", onDragOver);
    document.removeEventListener("drop", onDrop);
    document.removeEventListener("dragend", onDragEnd);
    document.removeEventListener("keydown", onKeyDown);
  };
}
