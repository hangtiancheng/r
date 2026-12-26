import { BlindWatermark, Watermark } from "watermark-js-plus";

import signature from "@/data/hangtiancheng.png";

export function createPaperWatermark(parent: HTMLElement) {
  const options = {
    parent,
    mutationObserve: false,
    backgroundPosition: "center top",
    rotate: 22,
    zIndex: 0,
  };
  if (parent.dataset.watermark === "signature") {
    return new Watermark({
      ...options,
      contentType: "image",
      image: signature,
      imageWidth: 190,
      width: 360,
      height: 220,
      globalAlpha: 0.08,
    });
  }
  return new BlindWatermark({
    ...options,
    content: "杭天铖",
    fontSize: "40px",
    fontWeight: "bold",
    width: 280,
    height: 160,
  });
}

export async function revealWatermark(file: File, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const image = await createImageBitmap(file);
  try {
    canvas.width = image.width;
    canvas.height = image.height;
    ctx.drawImage(image, 0, 0);
  } finally {
    image.close();
  }

  // BlindWatermark changes the paper by one shade. Its default color-burn
  // decoder assumes white, so sample the background to support dark mode too.
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = pixels;
  const counts = new Uint32Array(256);
  for (let i = 0; i < data.length; i += 4) counts[data[i]]++;
  const background = counts.indexOf(Math.max(...counts));
  for (let i = 0; i < data.length; i += 4) {
    const delta = Math.abs(data[i] - background);
    const shade = delta === 0 ? 255 : delta === 1 ? 0 : 200;
    data[i] = data[i + 1] = data[i + 2] = shade;
  }
  ctx.putImageData(pixels, 0, 0);
}
