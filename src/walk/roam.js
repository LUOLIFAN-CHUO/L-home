import { look, moveEye } from "./plan.js";

// Use a single frame for simultaneous movement, turning and dragging.
export function roam({ canvas, stick, eye, startMoving, paint }) {
  const keys = new Set(),
    taps = new Set();
  let frame = 0,
    previous = 0,
    drag,
    joystick,
    wheel = 0,
    dirty = false;
  function request() {
    if (frame) return;
    previous = performance.now() - 32;
    frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    const dt = Math.max(0.008, Math.min(0.1, (now - previous) / 1000));
    previous = now;
    const held = (code) => Number(keys.has(code) || taps.has(code));
    const forward = held("KeyW") - held("KeyS") - (joystick?.y || 0);
    const right = held("KeyD") - held("KeyA") + (joystick?.x || 0);
    const rise = held("KeyE") - held("KeyQ");
    const yaw = held("ArrowRight") - held("ArrowLeft");
    const pitch = held("ArrowUp") - held("ArrowDown");
    const moving = forward || right || rise || wheel;
    if (moving) {
      const walls = startMoving();
      const speed =
        (dt * (held("ShiftLeft") || held("ShiftRight") ? 205 : 112)) /
        Math.max(1, Math.hypot(forward, right));
      moveEye(eye, walls, forward * speed + wheel, right * speed);
      eye.z = Math.max(55, Math.min(190, eye.z + rise * dt * 82));
      wheel = 0;
    }
    if (yaw || pitch) look(eye, yaw * dt * 1.6, pitch * dt * 1.25);
    taps.clear();
    if (moving || yaw || pitch || dirty) {
      dirty = false;
      paint(true);
      if (keys.size || joystick) frame = requestAnimationFrame(tick);
    }
  }
  function keydown(e) {
    if (
      !/^(Key[WASDQE]|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$/.test(
        e.code,
      )
    )
      return false;
    if (!e.code.startsWith("Shift")) e.preventDefault();
    if (!e.repeat) {
      keys.add(e.code);
      taps.add(e.code);
      request();
    }
    return true;
  }
  function release() {
    joystick = null;
    stick.firstElementChild.style.transform = "";
  }
  function reset() {
    keys.clear();
    taps.clear();
    release();
    drag = null;
    dirty = false;
    wheel = 0;
    cancelAnimationFrame(frame);
    frame = 0;
  }
  window.addEventListener("keyup", (e) => {
    if (keys.delete(e.code) && (keys.size || joystick)) request();
  });
  window.addEventListener("blur", reset);
  document.addEventListener("visibilitychange", reset);
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || drag) return;
    canvas.setPointerCapture(e.pointerId);
    drag = e;
  };
  canvas.onlostpointercapture = () => {
    drag = null;
  };
  canvas.onpointermove = (e) => {
    if (drag?.pointerId !== e.pointerId) return;
    const scale =
      2 / Math.max(360, Math.min(canvas.clientWidth, canvas.clientHeight));
    look(
      eye,
      (drag.clientX - e.clientX) * scale,
      (e.clientY - drag.clientY) * scale,
    );
    drag = e;
    dirty = true;
    request();
  };
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      wheel = Math.max(
        -36,
        Math.min(36, wheel - e.deltaY * (e.deltaMode ? 4 : 0.14)),
      );
      request();
    },
    { passive: false },
  );
  function steer(e) {
    const rect = stick.getBoundingClientRect();
    const dx = e.clientX - rect.left - rect.width / 2,
      dy = e.clientY - rect.top - rect.height / 2;
    const range = rect.width * 0.29;
    const radius = Math.max(range, Math.hypot(dx, dy));
    joystick = { x: dx / radius, y: dy / radius };
    stick.firstElementChild.style.transform =
      "translate(" + joystick.x * range + "px," + joystick.y * range + "px)";
    request();
  }
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId);
    steer(e);
  };
  stick.onpointermove = (e) => {
    if (stick.hasPointerCapture(e.pointerId)) steer(e);
  };
  stick.onlostpointercapture = release;
  return { keydown, reset };
}
