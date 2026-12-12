import sharp from "sharp";
import { readFile, mkdir } from "node:fs/promises";

const recipes = JSON.parse(await readFile("src/data/cooking-stories.json", "utf8"));
const selected = new Set(process.argv.slice(2));
const sheets = new Map();
for (const [slug, [sheet, start, count, indices]] of Object.entries(recipes)) {
  if (selected.size && !selected.has(sheet)) continue;
  if (!sheets.has(sheet)) sheets.set(sheet, new Map());
  const tiles = sheets.get(sheet);
  for (let i = 0; i < count; i++) {
    const index = indices?.[i] ?? start + i;
    if (tiles.has(index)) throw Error("Duplicate illustration " + sheet + "/" + index);
    tiles.set(index, [slug, i + 1]);
  }
}

// The generated gutters can curve. Assign each connected patch to the cell
// containing its centroid, so a raised spatula stays with the correct pan.
function separate(data, width, height, columns) {
  const size = width * height;
  const seen = new Uint8Array(size);
  const queue = new Int32Array(size);
  const cells = Array.from({ length: columns ** 2 }, () => ({
    left: width, top: height, right: 0, bottom: 0, pixels: []
  }));
  for (let p = 0; p < size; p++) {
    if (seen[p] || data[4*p + 3] < 18) continue;
    let length = 1, xSum = 0, ySum = 0;
    queue[0] = p;
    seen[p] = 1;
    for (let k = 0; k < length; k++) {
      const v = queue[k], x = v % width;
      xSum += x;
      ySum += Math.floor(v / width);
      for (const n of [v-width, v+width, x ? v-1 : -1, x < width-1 ? v+1 : -1]) {
        if (n < 0 || n >= size || seen[n] || data[4*n + 3] < 18) continue;
        seen[n] = 1;
        queue[length++] = n;
      }
    }
    if (length < 10) continue;
    const col = Math.floor(xSum * columns / (length * width));
    const row = Math.floor(ySum * columns / (length * height));
    const cell = cells[row * columns + col];
    for (let k = 0; k < length; k++) {
      const v = queue[k], x = v % width, y = Math.floor(v / width);
      cell.left = Math.min(cell.left, x);
      cell.right = Math.max(cell.right, x);
      cell.top = Math.min(cell.top, y);
      cell.bottom = Math.max(cell.bottom, y);
      cell.pixels.push(v);
    }
  }
  return cells;
}

function fitsCell({left, top, right, bottom, pixels}, side) {
  return pixels.length >= side ** 2 * 0.07 && Math.max(right-left+1, bottom-top+1) <= side * 1.18;
}

// A translucent matte can connect otherwise separate subjects. Only retry
// failed grids. Always start from the original alpha to avoid cumulative loss.
function cutSheet(original, width, height, columns, tiles, sheet) {
  const indices = [...tiles.keys()];
  const originalCells = separate(original, width, height, columns);
  const valid = cells => indices.every(i => fitsCell(cells[i], width / columns));
  if (valid(originalCells)) return {data: original, cells: originalCells};
  const data = Buffer.from(original);
  for (const floor of [38, 95, 145, 176, 210]) {
    for (let i = 3; i < data.length; i += 4) {
      data[i] = Math.round(Math.max(0, original[i] - floor) * 255 / (255 - floor));
    }
    const cells = separate(data, width, height, columns);
    if (!valid(cells)) continue;
    // Reject remaining translucent patches in a gutter, not fine edges.
    const haze = indices.some(i => {
      const pixels = cells[i].pixels;
      let faint = 0;
      for (const p of pixels) if (data[4*p+3] < 80) faint++;
      return faint > pixels.length * 0.09;
    });
    if (haze && floor < 210) continue;
    console.log("Recovered grid", sheet, "alpha floor", floor);
    return {data, cells};
  }
  return {data: original, cells: originalCells};
}
for (const [sheet, tiles] of sheets) {
  const source = sharp("src/assets/story/" + sheet + ".png");
  const { width, height, hasAlpha } = await source.metadata();
  const columns = ["tomato", "salmon"].includes(sheet) ? 3 : 4;
  if (!hasAlpha || Math.abs(width / height - 1) > 0.08) throw Error("Check sprite source: " + sheet);
  const side = width / columns;
  const {data, cells} = sheet.startsWith("seq")
    ? cutSheet(await source.ensureAlpha().raw().toBuffer(), width, height, columns, tiles, sheet)
    : {};
  for (const [index, [slug, step]] of tiles) {
    const dir = "public/steps/" + slug;
    await mkdir(dir, { recursive: true });
    let tile;
    if (cells) {
      const { left, top, right, bottom, pixels } = cells[index];
      const w = right - left + 1, h = bottom - top + 1;
      if (!fitsCell(cells[index], side)) {
        console.error("Review grid", sheet, index, slug, step, w, h, pixels.length);
        process.exitCode = 1;
        continue;
      }
      const raw = Buffer.alloc(w * h * 4);
      for (const p of pixels) {
        const out = (Math.floor(p / width) - top) * w + p % width - left;
        raw.writeUInt32LE(data.readUInt32LE(4*p), 4*out);
      }
      tile = sharp(raw, { raw: { width: w, height: h, channels: 4 } })
        .resize(300, 300, { fit: "contain", background: "#00000000" })
        .extend({ top: 10, bottom: 10, left: 10, right: 10, background: "#00000000" });
    } else {
      tile = source.clone().extract({
        left: Math.round((index % columns) * side), top: Math.round(Math.floor(index / columns) * side),
        width: Math.floor(side), height: Math.floor(side)
      });
    }
    await tile.webp({ quality: 86 }).toFile(dir + "/" + step + ".webp");
  }
  console.log(sheet, tiles.size);
}
