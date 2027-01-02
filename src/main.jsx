import { ldkIdeas } from "./ldkIdeas";
import {
  Language,
  useText,
  displayName,
  languageKey,
  initialLanguage,
} from "./i18n";
import {
  displayTarget,
  toggleProjection,
  projectionSettings,
} from "./projection";
import React, { useMemo, useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  MousePointer2,
  Hand,
  Route,
  Ruler,
  Magnet,
  Grid2X2,
  Scan,
  Box,
  Undo2,
  Redo2,
  PenLine,
  Languages,
  Download,
  Minus,
  Plus,
  CircleHelp,
  CircleCheck,
  Maximize,
  BetweenHorizontalStart,
  Armchair,
  Rotate3d,
  PanelTop,
  TriangleAlert,
} from "lucide-react";
import { Library, Inspector, Tool, Schemes, Help } from "./Controls";
import {
  balconyRoute,
  catalog,
  demo,
  uid,
  place,
  move,
  rect,
  warning,
} from "./layout";
import { Plan } from "./Plan";
import { View3D, exportImage } from "./View3D";
import StudyIdeas from "./StudyIdeas";
import {
  addIdea,
  middleIdeas,
  curtainIdeas,
  measuredIdeas,
  swapIdeas,
  homeIdea,
  vanityIdea,
} from "./ideas";

const vanityPage = document.documentElement.dataset.plan === "vanity";
const swapPage =
  globalThis.L_HOME_MEASURED &&
  document.documentElement.dataset.plan === "swap";
const key = globalThis.L_HOME_MEASURED
  ? swapPage
    ? "l-home:swap:v1"
    : "l-home:measured:v1"
  : globalThis.L_HOME_LDK
    ? "l-home:ldk:v1"
    : vanityPage
      ? "l-home:vanity:v1"
      : "l-home:v1";
const initial = {
  x: 0,
  y: 0,
  zoom: 1,
  yaw: globalThis.L_HOME_LDK ? -0.23 : -0.32,
  pitch: globalThis.L_HOME_LDK ? 1.08 : 0.87,
};
const swapCamera = { ...initial, focusRoom: true, yaw: -0.2, pitch: 0.95 };
const vanityCamera = {
  ...initial,
  focusRoom: true,
  yaw: Math.PI + 0.25,
  pitch: 0.77,
};
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.plans?.some((p) => p.id === saved.active)) return saved;
  } catch {}
  if (globalThis.L_HOME_MEASURED || globalThis.L_HOME_LDK) {
    const prefix = swapPage
      ? "swap"
      : globalThis.L_HOME_MEASURED
        ? "measured"
        : "ldk";
    const presets = swapPage
      ? [...swapIdeas, measuredIdeas[0]]
      : globalThis.L_HOME_MEASURED
        ? measuredIdeas
        : ldkIdeas;
    return {
      name: swapPage
        ? "1K 双桌换位"
        : globalThis.L_HOME_MEASURED
          ? "1K 实测版"
          : "1LDK",
      active: prefix + "0",
      plans: presets.map((idea, i) => ({
        id: prefix + i,
        name: idea.name,
        items: idea.furniture(),
      })),
    };
  }
  if (vanityPage) {
    return {
      name: "我的新家",
      plans: [
        { name: vanityIdea.name, id: "vanity", items: vanityIdea.furniture() },
      ],
      active: "vanity",
    };
  }
  return {
    name: "我的新家",
    plans: [{ name: "方案 A", id: "a", items: demo() }],
    active: "a",
  };
}
function Header({
  data,
  edit,
  saved,
  is3d,
  mode,
  undo,
  redo,
  history,
  exportView,
  language,
  switchLanguage,
}) {
  const t = useText();
  return (
    <header>
      <div className="brand">
        <svg
          width="34"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
        >
          <path d="M2 12 18 2l16 10v15L18 35 2 27Z" fill="#147d63" />
          <path
            d="M9 14v9l9 5 9-5M18 28V17l9-5M18 17l-9-5"
            stroke="white"
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
        L-home
      </div>
      <i className="divider" />
      <button className="project" onClick={edit} title={t("修改项目名称")}>
        <span>{displayName(data, t)}</span>
        <PenLine size={14} />
      </button>
      <span className={"saved" + (saved ? "" : " failed")}>
        {saved ? <CircleCheck size={17} /> : <TriangleAlert size={17} />}
        {saved ? t("已自动保存") : t("未能保存")}
      </span>
      <div className="mode">
        <button className={is3d ? "" : "on"} onClick={() => mode(false)}>
          <Scan size={17} />
          {t("2D 设计")}
        </button>
        <button className={is3d ? "on" : ""} onClick={() => mode(true)}>
          <Box size={17} />
          {t("3D 预览")}
        </button>
      </div>
      <div className="actions">
        <button
          className="language"
          onClick={switchLanguage}
          lang={language === "ja" ? "zh-CN" : "ja"}
          aria-label={language === "ja" ? "切换到中文" : "日本語に切り替える"}
        >
          <Languages size={17} />
          <span>{language === "ja" ? "中文" : "日本語"}</span>
        </button>
        <Tool
          label={t("撤销")}
          icon={Undo2}
          onClick={undo}
          disabled={!history.past.length}
        />
        <Tool
          label={t("重做")}
          icon={Redo2}
          onClick={redo}
          disabled={!history.future.length}
        />
        <i className="divider" />
        <button className="primary" onClick={exportView}>
          <Download size={17} />
          {t("导出图片")}
        </button>
      </div>
    </header>
  );
}
function App({ language, switchLanguage }) {
  const t = useText();
  const [history, setHistory] = useState(() => ({
    past: [],
    data: load(),
    future: [],
  }));
  const { past, data, future } = history;
  const active = data.plans.find((p) => p.id === data.active);
  const [seat, setSeat] = useState(null);
  const projection = active.projection;
  const startCamera = (p) =>
    swapPage
      ? swapCamera
      : globalThis.L_HOME_MEASURED
        ? vanityCamera
        : p?.side === "south"
          ? { ...initial, yaw: Math.PI + initial.yaw }
          : initial;
  const [ideasOpen, setIdeasOpen] = useState(false);
  const [draft, setDraft] = useState(null),
    items = draft || active.items;
  const [saved, setSaved] = useState(true),
    [id, select] = useState(null),
    [is3d, set3d] = useState(
      () =>
        swapPage ||
        vanityPage ||
        (globalThis.L_HOME_LDK &&
          new URLSearchParams(location.search).get("view") === "3d"),
    );
  const [showRoute, setShowRoute] = useState(!!globalThis.L_HOME_MEASURED);
  const route = useMemo(
    () => (showRoute && !is3d ? balconyRoute(items) : null),
    [showRoute, is3d, items],
  );
  const target = useMemo(
    () => displayTarget(items, projection),
    [items, projection],
  );
  const hasSeats =
    is3d && target && active.items.some((f) => f.type === "sofa");
  const curtains = items.filter((f) => f.type === "curtain");
  const hasCurtains = curtains.length > 0;
  const openCurtains = curtains.some((f) => !f.open);
  const windowViews = globalThis.L_HOME_MEASURED && is3d;
  const showControls = projection || hasSeats || hasCurtains || windowViews;
  const [tool, setTool] = useState("select"),
    [measure, setMeasure] = useState(null),
    [snap, setSnap] = useState(true),
    [grid, setGrid] = useState(false),
    [dims, setDims] = useState(true);
  const [camera, cam] = useState(
      swapPage ? swapCamera : vanityPage ? vanityCamera : initial,
    ),
    [full, setFull] = useState(false),
    [help, setHelp] = useState(false),
    [mobile, setMobile] = useState(false);
  const [msg, message] = useState(""),
    [collapsed, collapse] = useState(false);
  const stage = useRef(),
    svg = useRef(),
    canvas = useRef(),
    drag = useRef(),
    timer = useRef();
  const f = items.find((item) => item.id === id);
  const conflicts = items.filter((o) => warning(o, items));
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }, [data]);
  function toast(text) {
    message(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => message(""), 2450);
  }
  function commit(next) {
    setHistory((h) => ({
      past: [...h.past.slice(-59), h.data],
      data: next,
      future: [],
    }));
  }
  function changePlan(updates) {
    commit({
      ...data,
      plans: data.plans.map((p) => (p === active ? { ...p, ...updates } : p)),
    });
  }
  function setItems(items) {
    changePlan({ items });
  }
  function update(patch) {
    setItems(items.map((o) => (o === f ? { ...o, ...patch } : o)));
  }
  function undo() {
    if (past.length) {
      cancel();
      setHistory({
        past: past.slice(0, -1),
        data: past.at(-1),
        future: [data, ...future],
      });
    }
  }
  function redo() {
    if (future.length) {
      cancel();
      setHistory({
        past: [...past, data],
        data: future[0],
        future: future.slice(1),
      });
    }
  }
  function cancel() {
    setSeat(null);
    select(null);
    setDraft(null);
    drag.current = null;
    setMeasure(null);
    setTool("select");
    setMobile(false);
  }
  function changeMode(next) {
    if (next === is3d) return;
    cancel();
    set3d(next);
    cam(next ? startCamera(projection) : initial);
  }
  function pick(o) {
    setTool("select");
    setMeasure(null);
    select(o.id);
    setMobile(false);
  }
  function add(source, p) {
    const item = { ...source, id: uid(), r: source.r || 0 };
    const [, , w, d] = rect(item);
    const placed = p
      ? move(item, p.x - w / 2, p.y - d / 2, items, snap)
      : place(item, items);
    setItems([...items, placed]);
    pick(placed);
    if (!p) cam(initial);
  }
  function remove() {
    setItems(items.filter((o) => o !== f));
    select(null);
  }
  function rotate() {
    const [x, y, w, h] = rect(f);
    update({ x: x + (w - h) / 2, y: y + (h - w) / 2, r: (f.r + 90) % 360 });
  }
  function rename(project) {
    const v = window
      .prompt(
        project ? t("项目名称") : t("方案名称"),
        displayName(project ? data : active, t),
      )
      ?.trim()
      .slice(0, 24);
    if (v && v !== displayName(project ? data : active, t))
      project
        ? commit({ ...data, name: v, renamed: true })
        : changePlan({ name: v, renamed: true });
  }
  function create(copy) {
    let n = data.plans.length;
    const name = () =>
      n < 26 ? "方案 " + String.fromCharCode(65 + n) : "方案 " + (n + 1);
    while (data.plans.some((p) => p.name === name())) n++;
    const plan = { id: uid(), name: name(), items: copy ? active.items : [] };
    if (copy && projection) plan.projection = projection;
    cancel();
    cam(is3d ? startCamera(plan.projection) : initial);
    commit({ ...data, active: plan.id, plans: [...data.plans, plan] });
  }
  function deletePlan() {
    if (
      data.plans.length < 2 ||
      !confirm(
        t(
          `删除「${active.name}」？`,
          `「${displayName(active, t)}」を削除しますか？`,
        ),
      )
    )
      return;
    const plans = data.plans.filter((p) => p !== active);
    cancel();
    commit({ ...data, active: plans[0].id, plans });
  }
  useEffect(() => {
    const keypress = (e) => {
      if (ideasOpen) return;
      if (e.key === "Escape") {
        setHelp(false);
        cancel();
        return;
      }
      if (
        help ||
        ["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName) ||
        drag.current
      )
        return;
      const k = e.key.toLowerCase();
      if (e.metaKey || e.ctrlKey) {
        if (k === "z" || k === "y") {
          e.preventDefault();
          if (k === "y" || e.shiftKey) redo();
          else undo();
        } else if (k === "d" && f) {
          e.preventDefault();
          add(f);
        }
        return;
      }
      if (!f) return;
      if (k === "r") rotate();
      if (["backspace", "delete"].includes(k)) remove();
      const vector = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
      }[e.key];
      if (vector) {
        e.preventDefault();
        update({ x: f.x + vector[0], y: f.y + vector[1] });
      }
    };
    window.addEventListener("keydown", keypress);
    return () => window.removeEventListener("keydown", keypress);
  });
  function local(e) {
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.current.getScreenCTM().inverse(),
    );
    return { x: pt.x, y: pt.y };
  }
  function down(e) {
    if (seat || !e.isPrimary || e.button > 1 || drag.current) return;
    stage.current.setPointerCapture(e.pointerId);
    const start = { x: e.clientX, y: e.clientY, camera };
    if (is3d || e.button === 1 || tool === "hand") {
      drag.current = {
        ...start,
        type: is3d && tool !== "hand" && e.button === 0 ? "orbit" : "pan",
      };
      return;
    }
    const p = local(e);
    if (tool === "measure") {
      const a = [p.x, p.y];
      if (measure?.pending) {
        setMeasure({ a: measure.a, b: a });
      } else {
        setMeasure({ a, b: a, pending: true });
        drag.current = { ...start, type: "measure", a };
      }
      return;
    }
    const item = items.find(
      (o) => o.id === e.target.closest("[data-id]")?.dataset.id,
    );
    if (!item) {
      select(null);
      drag.current = { ...start, type: "pan" };
      return;
    }
    pick(item);
    drag.current = {
      ...start,
      type: "item",
      item,
      p,
      inverse: svg.current.getScreenCTM().inverse(),
    };
  }
  function pointerMove(e) {
    const state = drag.current;
    if (!e.isPrimary) return;
    if (!state) return;
    const x = e.clientX - state.x,
      y = e.clientY - state.y,
      prev = state.camera;
    if (state.type === "pan") cam({ ...prev, x: prev.x + x, y: prev.y + y });
    if (state.type === "orbit")
      cam({
        ...prev,
        yaw: prev.yaw + x * 0.008,
        pitch: Math.max(0.12, Math.min(1.56, prev.pitch + y * 0.008)),
      });
    if (state.type === "measure" && Math.hypot(x, y) > 4) {
      const p = local(e);
      setMeasure({ a: state.a, b: [p.x, p.y] });
    }
    if (state.type === "item" && (state.items || Math.hypot(x, y) > 1)) {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
          state.inverse,
        ),
        o = state.item;
      const next = move(
        o,
        o.x + p.x - state.p.x,
        o.y + p.y - state.p.y,
        active.items,
        snap && !e.altKey,
      );
      state.items = active.items.map((v) => (v === o ? next : v));
      setDraft(state.items);
    }
  }
  function up(e) {
    if (!e.isPrimary) return;
    if (drag.current?.items && e.type === "pointerup")
      setItems(drag.current.items);
    drag.current = null;
    setDraft(null);
  }
  function zoom(factor, e) {
    if (seat) return;
    const box = stage.current.getBoundingClientRect();
    const dx = e ? e.clientX - box.left - box.width / 2 : 0,
      dy = e ? e.clientY - box.top - box.height / 2 : 0;
    cam((c) => {
      const zoom = Math.max(0.45, Math.min(5, c.zoom * factor));
      return {
        ...c,
        zoom,
        x: dx + ((c.x - dx) * zoom) / c.zoom,
        y: dy + ((c.y - dy) * zoom) / c.zoom,
      };
    });
  }
  async function exportView() {
    try {
      await exportImage(
        is3d ? canvas.current : svg.current,
        displayName(data, t) + "-" + displayName(active, t),
        is3d,
      );
      toast(t("已生成 PNG 图片"));
    } catch {
      toast(t("导出失败，请重试"));
    }
  }
  const choose = (t) => {
    cancel();
    setTool(t);
  };
  return (
    <>
      <Header
        {...{
          data,
          saved,
          is3d,
          history,
          undo,
          redo,
          exportView,
          language,
          switchLanguage,
        }}
        edit={() => rename(true)}
        mode={changeMode}
      />
      <main>
        {!is3d && (
          <div
            className={
              "panel" +
              (mobile ? " open" : "") +
              (f ? " inspecting" : "") +
              (collapsed && !f ? " closed" : "")
            }
          >
            <Library
              hidden={!!f}
              items={items}
              pick={pick}
              add={add}
              onClose={() => setMobile(false)}
            />
            {f && (
              <Inspector
                key={f.id}
                f={f}
                items={items}
                close={() => select(null)}
                update={update}
                rotate={rotate}
                remove={remove}
                duplicate={() => add(f)}
              />
            )}
          </div>
        )}
        <div className="workspace">
          <div
            className={"stage " + (seat ? "seated" : is3d ? "orbit" : tool)}
            ref={stage}
            onPointerDown={down}
            onPointerMove={pointerMove}
            onPointerUp={up}
            onPointerCancel={up}
            onWheel={(e) => zoom(Math.exp(-e.deltaY * 0.0014), e)}
            onDragOver={(e) => {
              if (!is3d) e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();
              const source = catalog.find(
                (o) => o.type === e.dataTransfer.getData("text/plain"),
              );
              if (source && !is3d) add(source, local(e));
            }}
          >
            {is3d ? (
              <View3D
                {...{ items, camera, full, projection, seat, target }}
                canvasRef={canvas}
              />
            ) : (
              <Plan
                {...{ items, measure, grid, camera, projection, route }}
                selected={f}
                dimensions={dims}
                svgRef={svg}
              />
            )}
          </div>
          <Schemes
            data={data}
            showIdeas={() => setIdeasOpen(true)}
            switchTo={(active) => {
              cancel();
              cam(
                is3d
                  ? startCamera(
                      data.plans.find((p) => p.id === active)?.projection,
                    )
                  : initial,
              );
              commit({ ...data, active });
            }}
            create={create}
            rename={() => rename(false)}
            remove={deletePlan}
          />
          {!seat && (
            <div className="float tools">
              <Tool
                label={is3d ? t("旋转视角") : t("选择与移动")}
                icon={is3d ? Rotate3d : MousePointer2}
                active={tool === "select"}
                onClick={() => choose("select")}
              />
              <Tool
                label={t("平移画布")}
                icon={Hand}
                active={tool === "hand"}
                onClick={() => choose("hand")}
              />
              {is3d ? (
                <>
                  <i className="divider" />
                  <Tool
                    icon={PanelTop}
                    active={full}
                    label={t("显示完整墙高")}
                    onClick={() => setFull(!full)}
                  >
                    {full ? t("完整墙") : t("矮墙")}
                  </Tool>
                  <Tool
                    icon={Scan}
                    label={t("主室特写")}
                    active={!!camera.focusRoom}
                    onClick={() =>
                      cam({
                        ...camera,
                        zoom: 1,
                        x: 0,
                        y: 0,
                        focusRoom: !camera.focusRoom,
                      })
                    }
                  >
                    {t("主室特写")}
                  </Tool>
                </>
              ) : (
                <>
                  <Tool
                    label={t("测量两点距离")}
                    icon={Ruler}
                    active={tool === "measure"}
                    onClick={() =>
                      choose(tool === "measure" ? "select" : "measure")
                    }
                  />
                  <i className="divider" />
                  <Tool
                    label={t("吸附对齐")}
                    icon={Magnet}
                    active={snap}
                    onClick={() => setSnap(!snap)}
                  />
                  <Tool
                    label={t("显示网格（25 cm）")}
                    icon={Grid2X2}
                    active={grid}
                    onClick={() => setGrid(!grid)}
                  />
                  <Tool
                    label={t("显示户型尺寸")}
                    icon={BetweenHorizontalStart}
                    active={dims}
                    onClick={() => setDims(!dims)}
                  />
                </>
              )}
            </div>
          )}
          <div className="help">
            <Tool
              label={t("使用说明")}
              icon={CircleHelp}
              onClick={() => setHelp(true)}
            />
          </div>
          {!is3d && !f && (
            <button
              className="fold"
              aria-label={collapsed ? t("展开家具库") : t("收起家具库")}
              onClick={() => collapse(!collapsed)}
            >
              <span>{collapsed ? "›" : "‹"}</span>
            </button>
          )}
          {!seat && (
            <div className="float zoom">
              {!is3d && (
                <Tool
                  icon={Route}
                  label={t("检查到阳台的 70 cm 通道")}
                  active={showRoute}
                  onClick={() => setShowRoute(!showRoute)}
                >
                  <span className="route-label">{t("通道")}</span>
                </Tool>
              )}
              <Tool
                label={t("缩小")}
                icon={Minus}
                onClick={() => zoom(1 / 1.2)}
              />
              <button
                className="percent"
                title={t("重置缩放")}
                onClick={() => cam(is3d ? startCamera(projection) : initial)}
              >
                {Math.round(camera.zoom * 100)}%
              </button>
              <Tool label={t("放大")} icon={Plus} onClick={() => zoom(1.2)} />
              <i className="divider" />
              <Tool
                icon={Maximize}
                label={t("适应画布")}
                onClick={() => cam(is3d ? startCamera(projection) : initial)}
              />
            </div>
          )}
          {!is3d && (
            <div
              className="north"
              style={
                globalThis.L_HOME_LDK
                  ? { transform: "rotate(85deg)" }
                  : undefined
              }
            >
              <b>N</b>
              <svg width="24" height="29" viewBox="0 0 24 29">
                <path
                  d="M12 1L2 27 12 22 22 27Z"
                  stroke="currentColor"
                  fill="white"
                />
                <path d="M12 1L2 27 12 22Z" fill="currentColor" />
              </svg>
            </div>
          )}
          {!is3d && (
            <button
              className="mobile-add primary"
              onClick={() => {
                select(null);
                setMobile(!mobile);
              }}
            >
              <Armchair size={17} />
              {t("家具库")}
            </button>
          )}
          {showControls && (
            <div className="float projection-controls">
              {hasCurtains && seat !== "empty" && (
                <button
                  className="primary"
                  onClick={() =>
                    setItems(
                      items.map((item) =>
                        item.type === "curtain"
                          ? { ...item, open: openCurtains }
                          : item,
                      ),
                    )
                  }
                >
                  {openCurtains ? t("拉开窗帘") : t("合上窗帘")}
                </button>
              )}
              {projection && (
                <button
                  className="primary"
                  onClick={() =>
                    changePlan({
                      projection: toggleProjection(projection),
                    })
                  }
                >
                  {projectionSettings(projection).mode === "down"
                    ? t("收起幕布")
                    : t("放下幕布")}
                </button>
              )}
              {(hasSeats || windowViews) &&
                [
                  [t("全景"), null],
                  ...(globalThis.L_HOME_MEASURED
                    ? [
                        [t("空房对照", "家具なし"), "empty"],
                        [t("窗边看房", "窓からの眺め"), "window"],
                      ]
                    : []),
                  ...(hasSeats
                    ? [
                        [t("沙发左座"), "left"],
                        [t("沙发右座"), "right"],
                      ]
                    : []),
                ].map(([label, value]) => (
                  <button
                    key={label}
                    aria-pressed={seat === value}
                    onClick={() => setSeat(value)}
                  >
                    {label}
                  </button>
                ))}
            </div>
          )}
          {(msg ||
            (is3d && !hasSeats && !seat) ||
            tool === "measure" ||
            conflicts.length > 0) && (
            <div
              role="status"
              className={"info" + (showControls ? " projection-status" : "")}
            >
              {msg ||
                (is3d && !hasSeats && !seat
                  ? t("拖动旋转视角 · 滚轮缩放")
                  : tool === "measure"
                    ? t("点击两点或拖动测距 · Esc 退出")
                    : t(
                        `${conflicts.length} 件家具需检查位置`,
                        `家具${conflicts.length}点の位置を確認してください`,
                      ))}
            </div>
          )}
        </div>
      </main>
      {help && <Help close={() => setHelp(false)} />}
      {ideasOpen && (
        <StudyIdeas
          close={() => setIdeasOpen(false)}
          choose={(idea) => {
            setIdeasOpen(false);
            cancel();
            const middle =
              middleIdeas.includes(idea) || curtainIdeas.includes(idea);
            setShowRoute(!!globalThis.L_HOME_MEASURED || middle);
            if (middle) set3d(false);
            else if (
              idea.projection ||
              idea === homeIdea ||
              idea === vanityIdea
            )
              set3d(true);
            if (idea === homeIdea || idea === vanityIdea) setFull(false);
            cam(
              idea === vanityIdea ? vanityCamera : startCamera(idea.projection),
            );
            commit(addIdea(data, idea));
            toast(
              t(`已新建「${idea.name}」`, `「${t(idea.name)}」を作成しました`),
            );
          }}
        />
      )}
    </>
  );
}
function LocalizedApp() {
  const [language, setLanguage] = useState(initialLanguage);
  useEffect(() => {
    document.documentElement.lang = language;
    const title = globalThis.L_HOME_MEASURED
      ? swapPage
        ? language === "ja"
          ? "1K 配置の比較"
          : "1K 双桌换位"
        : language === "ja"
          ? "1K 実測版"
          : "1K 实测版"
      : globalThis.L_HOME_LDK
        ? language === "ja"
          ? "1LDK・2人の書斎"
          : "1LDK 双人双桌"
        : language === "ja"
          ? vanityPage
            ? "ドレッサー付き"
            : "家具レイアウト"
          : vanityPage
            ? "梳妆台方案"
            : "家具布局";
    document.title = "L-home · " + title;
  }, [language]);
  function switchLanguage() {
    const next = language === "ja" ? "zh-CN" : "ja";
    setLanguage(next);
    try {
      localStorage.setItem(languageKey, next);
    } catch {}
    const url = new URL(location.href);
    if (url.searchParams.has("lang") && location.protocol !== "file:") {
      url.searchParams.delete("lang");
      history.replaceState(null, "", url);
    }
  }
  return (
    <Language.Provider value={language}>
      <App language={language} switchLanguage={switchLanguage} />
    </Language.Provider>
  );
}
createRoot(document.getElementById("root")).render(<LocalizedApp />);
