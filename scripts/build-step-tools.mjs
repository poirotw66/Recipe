import sharp from "sharp";

// The generated transparent sheet has a faint white matte. Normalize its
// alpha floor before WebP encoding to avoid square edges on bold backgrounds.
const { data, info } = await sharp("src/assets/step-tools.png").ensureAlpha()
  .resize(960, 960).raw().toBuffer({ resolveWithObject: true });
for (let i = 3; i < data.length; i += 4) {
  data[i] = Math.max(0, Math.round((data[i] - 95) * 255 / 160));
}
await sharp(data, { raw: info }).webp({ quality: 87 }).toFile("public/step-tools.webp");
