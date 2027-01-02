import { useText, displayName } from "./i18n";
import React, { useState, useEffect } from "react";
import {
  Plus,
  ArrowLeft,
  Search,
  RotateCw,
  Copy,
  Trash2,
  Check,
  X,
  TriangleAlert,
  ChevronDown,
  Layers,
  PenLine,
  ChevronRight,
  SlidersHorizontal,
  BookOpen,
} from "lucide-react";
import { catalog, warning, curtainGap, limits } from "./layout";
import { picture } from "./models";

export function Tool({
  icon: Icon,
  label,
  active,
  onClick,
  children,
  ...props
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={"tool" + (active ? " active" : "")}
      aria-pressed={active}
      onClick={onClick}
      {...props}
    >
      <Icon size={19} />
      {children}
    </button>
  );
}
export function Library({ items, add, pick, hidden, onClose }) {
  const t = useText();
  const [term, setTerm] = useState(""),
    [cat, setCat] = useState("全部"),
    [list, setList] = useState(false);
  const results = (list ? items : catalog.slice(0, -1)).filter(
    (f) =>
      (cat === "全部" || cat === f.category || list) &&
      [
        f.name,
        displayName(f, t),
        f.type === "curtain" ? "床帘 隔断帘 窗帘 カーテン" : "",
      ].some((text) => text.includes(term.trim())),
  );
  return (
    <aside className="library" hidden={hidden}>
      <div className="pad">
        <div className="between heading">
          <h2>{list ? t("已放置") : t("家具库")}</h2>
          <button
            className="textBtn"
            onClick={() => {
              setList(!list);
              setTerm("");
            }}
          >
            {list ? (
              t("家具库")
            ) : (
              <>
                {t("已放置")} <b>{items.length}</b>
              </>
            )}
            <ChevronRight size={15} />
          </button>
          <Tool
            icon={X}
            label={t("关闭家具库")}
            onClick={onClose}
            data-mobile=""
          />
        </div>
        <label className="search">
          <Search size={17} />
          <input
            placeholder={t("搜索家具")}
            aria-label={t("搜索家具")}
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
          {term && (
            <button aria-label={t("清空搜索")} onClick={() => setTerm("")}>
              <X size={16} />
            </button>
          )}
        </label>
        {!list && (
          <div className="categories">
            {["全部", "客厅", "卧室", "办公", "更多"].map((category) =>
              category === "更多" ? (
                <label
                  key={category}
                  className={["家电", "装饰"].includes(cat) ? "chosen" : ""}
                >
                  <SlidersHorizontal size={16} />
                  <select
                    aria-label={t("更多分类")}
                    value={cat}
                    onChange={(e) => setCat(e.target.value)}
                  >
                    {["全部", "客厅", "卧室", "办公", "家电", "装饰"].map(
                      (c) => (
                        <option key={c} value={c}>
                          {t(c)}
                        </option>
                      ),
                    )}
                  </select>
                </label>
              ) : (
                <button
                  key={category}
                  className={category === cat ? "chosen" : ""}
                  onClick={() => setCat(category)}
                >
                  {t(category)}
                </button>
              ),
            )}
          </div>
        )}
      </div>
      <div className="scroll">
        {results.length ? (
          <div className="cards">
            {results.map((f) => (
              <button
                key={f.id || f.type}
                className="card"
                draggable={!list}
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/plain", f.type);
                  e.dataTransfer.effectAllowed = "copy";
                }}
                onClick={() => (list ? pick(f) : add(f))}
                title={
                  list
                    ? t("选中" + f.name, displayName(f, t) + "を選択")
                    : t("添加" + f.name, displayName(f, t) + "を追加")
                }
              >
                <img draggable="false" alt="" src={picture(f)} />
                <strong>{displayName(f, t)}</strong>
                <span>
                  {f.w} × {f.type === "curtain" ? f.h : f.d} cm
                  {f.type === "curtain" ? t(" 宽高", " 幅×高") : ""}
                </span>
                {!list && (
                  <i>
                    <Plus size={14} />
                  </i>
                )}
                {list && warning(f, items) && (
                  <TriangleAlert size={16} color="#b85520" />
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="empty">
            {list && !items.length ? t("还没有放置家具") : t("没有匹配的家具")}
          </div>
        )}
      </div>
      <div className="foot">
        <button className="custom" onClick={() => add(catalog.at(-1))}>
          <Plus size={17} />
          {t("自定义家具")}
        </button>
      </div>
    </aside>
  );
}
export function Field({ value, label, commit, min, max }) {
  const units = globalThis.L_HOME_MEASURED ? 10 : 2;
  const [draft, set] = useState(String(value));
  useEffect(() => set(String(value)), [value]);
  function save() {
    let v = draft.trim();
    if (min != null && v && Number.isFinite(+v))
      v = Math.round(Math.max(min, Math.min(max, +v)) * units) / units;
    else if (min != null) v = value;
    if (!v && v !== 0) v = value;
    set(String(v));
    if (v !== value) commit(v);
  }
  return (
    <label className="field">
      {label}
      <input
        type={min == null ? "text" : "number"}
        min={min}
        max={max}
        step={1 / units}
        maxLength={24}
        value={draft}
        onChange={(e) => set(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.target.blur();
        }}
      />
    </label>
  );
}
export function Inspector({
  f,
  items,
  update,
  close,
  rotate,
  remove,
  duplicate,
}) {
  const t = useText();
  const notice = warning(f, items);
  return (
    <aside className="inspector">
      <div className="between heading">
        <button className="back" onClick={close}>
          <ArrowLeft size={18} />
          {t("家具属性")}
        </button>
        <Tool label={t("关闭属性")} icon={X} onClick={close} />
      </div>
      <div className="scroll">
        <div className="preview">
          <img src={picture(f)} alt={displayName(f, t)} />
        </div>
        {f.type === "curtain" && (
          <div className="curtain-option">
            <button
              className="primary"
              onClick={() => update({ open: !f.open })}
            >
              {f.open ? t("合上这段窗帘") : t("拉开这段窗帘")}
            </button>
            <p className="hint">
              {f.open
                ? t(
                    `已拉开，中间约 ${Math.round(f.w * curtainGap)} cm 宽。`,
                    `中央が約${Math.round(f.w * curtainGap)} cm開いています。`,
                  )
                : t("已合上，左右两片从中间拉开。")}
            </p>
          </div>
        )}
        {notice && (
          <p className="notice" role="alert">
            <TriangleAlert size={16} />
            {t(notice)}
          </p>
        )}
        <Field
          label={t("名称")}
          value={displayName(f, t)}
          commit={(name) => update({ name, renamed: true })}
        />
        <div className="row">
          {[
            [f.type === "curtain" ? "轨道长" : "宽", "w"],
            [f.type === "curtain" ? "褶深" : "深", "d"],
            [f.type === "curtain" ? "总高" : "高", "h"],
          ].map(([name, key]) => (
            <Field
              key={key}
              label={t(name) + " (cm)"}
              value={f[key]}
              min={1}
              max={key === "h" ? 350 : 700}
              commit={(v) => update({ [key]: v })}
            />
          ))}
        </div>
        <div className="row">
          {["x", "y"].map((key) => (
            <Field
              key={key}
              label={key.toUpperCase() + " (cm)"}
              value={f[key]}
              min={key === "x" ? limits.left : limits.top}
              max={key === "x" ? limits.right : limits.bottom}
              commit={(v) => update({ [key]: v })}
            />
          ))}
        </div>
        <p className="label">{t("颜色")}</p>
        <div className="swatches">
          {[
            "#98ae99",
            "#cba077",
            "#dbbea1",
            "#94aab9",
            "#c88469",
            "#4e5859",
          ].map((col) => (
            <button
              key={col}
              style={{ background: col }}
              aria-label={t("颜色") + " " + col}
              onClick={() => update({ color: col })}
            >
              {col === f.color && <Check size={15} color="white" />}
            </button>
          ))}
          <label title={t("自选颜色")}>
            <Plus size={15} />
            <input
              type="color"
              aria-label={t("自选颜色")}
              value={f.color}
              onChange={(e) => update({ color: e.target.value })}
            />
          </label>
        </div>
        <div className="row ops">
          <button onClick={rotate}>
            <RotateCw size={17} />
            {t("旋转")} {f.r}°
          </button>
          <button onClick={duplicate}>
            <Copy size={16} />
            {t("复制")}
          </button>
          <Tool label={t("删除家具")} icon={Trash2} onClick={remove} />
        </div>
        <p className="hint">{t("选中后用方向键微调 1 cm，按 R 旋转。")}</p>
      </div>
    </aside>
  );
}
export function Schemes({ data, switchTo, create, rename, remove, showIdeas }) {
  const t = useText();
  const [open, set] = useState(false);
  const active = data.plans.find((p) => p.id === data.active);
  const run = (fn) => () => {
    set(false);
    fn();
  };
  return (
    <div className="schemes">
      <button
        className="float scheme"
        onClick={() => set(!open)}
        aria-expanded={open}
      >
        <Layers size={18} />
        <span>{displayName(active, t)}</span>
        <ChevronDown size={16} />
      </button>
      <button className="float study-button" onClick={showIdeas}>
        <BookOpen size={17} />
        {t("双人学习")}
      </button>
      {open && (
        <>
          <div className="curtain" onClick={() => set(false)} />
          <div className="float menu">
            {data.plans.map((p) => (
              <button key={p.id} onClick={run(() => switchTo(p.id))}>
                <span>{displayName(p, t)}</span>
                {p === active && <Check size={16} />}
              </button>
            ))}
            <hr />
            <button onClick={run(() => create(false))}>
              <Plus size={16} />
              {t("新建空白方案")}
            </button>
            <button onClick={run(() => create(true))}>
              <Copy size={16} />
              {t("复制当前方案")}
            </button>
            <button onClick={run(rename)}>
              <PenLine size={16} />
              {t("重命名方案")}
            </button>
            <button onClick={run(remove)} disabled={data.plans.length === 1}>
              <Trash2 size={16} />
              {t("删除当前方案")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
export function Help({ close }) {
  const t = useText();
  return (
    <div className="modal" onClick={close}>
      <section
        role="dialog"
        aria-label={t("使用说明")}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="between">
          <h2>{t("使用说明")}</h2>
          <Tool label={t("关闭说明")} icon={X} onClick={close} />
        </div>
        <h3>{t("布置家具")}</h3>
        <p>
          {t(
            "点击或拖入家具，选中后编辑尺寸和颜色。按 R 旋转，方向键微调，Delete 删除，Esc 取消选择。按 Ctrl / ⌘ + Z 撤销。点击方案名可以复制方案或从空房间开始。",
            "家具をクリックするか、部屋にドラッグして追加します。選択するとサイズや色を変更できます。Rで回転、矢印キーで微調整、Deleteで削除、Escで選択解除、Ctrl / ⌘ + Zで元に戻します。プラン名を押すと複製や新規作成ができます。",
          )}
        </p>
        <h3>{t("查看距离")}</h3>
        <p>
          {t(
            "选中时标出四个方向的最近间距，单位为厘米。用测距工具点击两点可单独测量。吸附开启时，拖动到距离边缘 5 cm 以内会自动贴齐。X 向右，Y 向下，原点在厨房一侧的左上角。",
            "家具を選ぶと上下左右の最短距離をcm単位で表示します。距離ツールで2点を指定して測ることもできます。スナップがオンのときは、5 cm以内に近づけると端が揃います。原点は居室のキッチン側の角で、右がX、下がYの正方向です。",
          )}
        </p>
        <p>
          {t(
            "右下角「通道」检查从房门到阳台能否连续通过 70 cm 宽的空间。按房门全开、衣柜关闭、地毯可行走估算。拖动家具会重新计算，开门范围另看位置提示。",
            "右下の「通路」で、部屋の入口からバルコニーまで幅70 cmの経路があるか確認できます。ドアは全開、クローゼットは閉じた状態で、ラグの上は通れるものとして計算します。家具を動かすと経路を再計算します。扉の開閉スペースは配置時の警告で確認してください。",
          )}
        </p>
        {globalThis.L_HOME_MEASURED ? (
          <>
            <h3>{t("1K 实测版")}</h3>
            <p>
              {t(
                "从阳台看，厨房右侧凸出 60 cm，柱前净宽 290 cm。橙色虚线标出下方净高 200 cm 的区域，暂按厨房端延至窗边柱。3D 切到完整墙可看上方结构。门扇至墙角 220 cm，灶台至窗边柱 235 + 150 cm。其他墙体、门扇和柜体位置仍为估算。",
                "キッチン側の出っ張りは60 cm、対面の壁まで290 cm。オレンジの破線内は有効高さ200 cm。キッチン端から窓際の柱までと仮定しています。3Dで壁を高くすると表示されます。開いたドアから壁の角まで220 cm、コンロ側から窓際の柱まで235 + 150 cm。その他の壁や扉、収納の位置は推定です。",
              )}
            </p>
          </>
        ) : globalThis.L_HOME_LDK ? (
          <>
            <h3>{t("关于这套 1LDK", "この1LDKについて")}</h3>
            <p>
              {t(
                "按图纸 550 × 815 cm 估算，原点在左上墙线，图纸右侧偏上为北。层高暂取 240 cm。通道从玄关内侧起算，假设客卧隔断关闭、客厅阳台门右半边可通行。请实测墙柱、柜门、窗扇和冰箱位置。",
                "図面の550 × 815 cmを基にした概算です。左上が原点で北は右方向、天井高は240 cmと仮定。玄関の内側から、寝室の仕切りを閉め、LDKの掃き出し窓の右側を開けた状態で通路を計算します。柱や建具、冷蔵庫置き場は現地でご確認ください。",
              )}
            </p>
          </>
        ) : (
          <>
            <h3>{t("关于这套 1K 户型")}</h3>
            <p>
              {t(
                "按图纸标注换算，北朝上，主房间纵深 670 cm，宽约 377.5 / 342.5 cm。墙厚、柱子、门窗、厨卫和柜体位置按照片估算。3D 层高暂取 240 cm，桌面摆件等不计入主体高度。摆放提示仅供参考，购买前请复尺。",
                "北が上です。居室の奥行きは670 cm、幅は約377.5 cmと342.5 cmです。壁厚や柱、建具、水回り、収納の位置は概算です。3Dでは天井高を240 cmとし、小物は家具の高さに含めません。購入前に実際の寸法をご確認ください。",
              )}
            </p>
          </>
        )}
        <p>
          {t(
            "数据只保存在当前浏览器和地址下。导出图片可留作参考，清除浏览器数据会丢失方案。",
            "プランはこのブラウザー内にだけ保存されます。必要に応じて画像を保存してください。ブラウザーのデータを消すとプランも消えます。",
          )}
        </p>
      </section>
    </div>
  );
}
