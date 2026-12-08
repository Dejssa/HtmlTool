# Changelog

## 2026-12-08

Static HtmlTool site for GitHub Pages: HTML, CSS, and client-side JavaScript only.

### Shell

- Header and sidebar. Applications are chosen from the sidebar.
- First application: Draw on image.

### Draw on image

- Open or drop a picture, or start from the sample. Paint whole pixels, then save a PNG.
- Pen, eraser, and brush size in pixels. Strokes stay on the pixel grid.
- Zoom with the toolbar or Ctrl+scroll. A grid appears when pixels are large enough.
- Undo with Ctrl+Z, or with the chip at the bottom-left. Redo with Ctrl+Shift+Z or Ctrl+Y.
- Copy a color from the picture with the eyedropper, or Alt+click. The pen then uses that color.
- Darker, Brighter, and the shade slider change the lightness of the selected color and keep its hue.
- Transparent block, toggled with Ctrl+Alt+B or the chip at the bottom-right. The pen can cover only pixels that already have color. While the block is on, empty pixels are washed grey. That wash is not saved into the PNG.
- Tile mode repeats the picture in a 3×3 grid so opposite edges sit against each other. Paint any copy; a brush that crosses an edge continues on the opposite side. The saved PNG is still one tile.
