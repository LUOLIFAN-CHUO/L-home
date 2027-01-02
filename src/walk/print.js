export async function readPrint() {
  const print = document.getElementById("print");
  await print.decode();
  const canvas = document.createElement("canvas");
  canvas.width = print.naturalWidth;
  canvas.height = print.naturalHeight;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(print, 0, 0);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}
