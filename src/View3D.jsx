import { useText } from "./i18n";
import { useEffect, useMemo, useState } from "react";
import { view } from "./layout";
import { scene } from "./models";
import { draw, drawSeat } from "./render";
import { seatEye } from "./projection";
export function View3D({
  items,
  camera,
  full,
  canvasRef,
  projection,
  seat,
  target,
}) {
  const t = useText();
  const windowView =
    globalThis.L_HOME_MEASURED && (seat === "empty" || seat === "window");
  const faces = useMemo(
    () =>
      scene(
        windowView && seat === "empty" ? [] : items,
        full || !!seat,
        projection,
        windowView,
      ),
    [items, full, projection, seat, windowView],
  );
  const [size, setSize] = useState(null);
  useEffect(() => {
    const el = canvasRef.current;
    const observer = new ResizeObserver(() =>
      setSize([el.clientWidth, el.clientHeight]),
    );
    observer.observe(el);
    setSize([el.clientWidth, el.clientHeight]);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!size || !size[0] || !size[1]) return;
    const canvas = canvasRef.current,
      [w, h] = size;
    function paint(fast) {
      const s = fast ? Math.min(1, 950 / w) : Math.min(2, 2200 / w, 1600 / h);
      canvas.width = Math.round(w * s);
      canvas.height = Math.round(h * s);
      if (globalThis.L_HOME_MEASURED && windowView) {
        drawSeat(canvas, faces, [555, 155, 142], [0, 180, 116]);
        return;
      }
      if (seat) {
        const sofa = items.find((f) => f.type === "sofa");
        drawSeat(canvas, faces, seatEye(sofa, seat), target);
        return;
      }
      draw(canvas, faces, {
        ...camera,
        panX: camera.x / w,
        panY: camera.y / h,
        fast,
        padding: 0.075,
      });
    }
    if (seat) {
      paint(false);
      return;
    }
    const frame = requestAnimationFrame(() => paint(true)),
      timer = setTimeout(() => paint(false), 165);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [faces, size, camera, seat, items, target, windowView]);
  return <canvas ref={canvasRef} aria-label={t("三维户型预览")} />;
}
export async function exportImage(el, name, is3d) {
  const canvas = document.createElement("canvas");
  let source = el;
  if (!is3d) {
    const svg = el.cloneNode(true);
    svg.removeAttribute("style");
    svg.querySelector("[data-overlay]")?.remove();
    svg.setAttribute("width", String(view.w * 2));
    svg.setAttribute("height", String(view.h * 2));
    const img = new Image();
    img.src =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(new XMLSerializer().serializeToString(svg));
    await img.decode();
    source = img;
  }
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#f8f9f7";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0);
  const link = document.createElement("a");
  link.download = name + (is3d ? "-3D" : "-2D") + ".png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}
