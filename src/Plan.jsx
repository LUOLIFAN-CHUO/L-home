import {
  corner,
  doorEnd,
  hingeY,
  behindDoor,
  kitchenEnd,
  divider,
  column,
  side,
  clearWidth,
  returnDepth,
  wideWall,
  soffit,
  pier,
} from "./measured";
import { LdkPlan } from "./LdkPlan";
import { useText, displayName } from "./i18n";
import React from "react";
import {
  curtainPanels,
  fixed,
  solid,
  rect,
  freeSpace,
  warning,
  view,
} from "./layout";
import { picture } from "./models";
import { projectionSettings } from "./projection";

const wall = "#414846",
  accent = "#087955";
function Definitions() {
  return (
    <defs>
      <pattern id="wood" patternUnits="userSpaceOnUse" width="182" height="108">
        {["#f2dfc6", "#eedabe", "#f3e0c8", "#f2dec3", "#efdabf", "#f4e2ca"].map(
          (col, i) => (
            <g key={i} transform={`translate(0 ${18 * i})`}>
              <rect width="182" height="18.3" fill={col} />
              <path
                d={`M0 .5H182 M${[57, 145, 85, 24, 106, 167][i]} 0v18`}
                stroke="#bc956f"
                strokeOpacity=".4"
                strokeWidth=".8"
              />
              {Array.from({ length: 9 }, (_, k) => (
                <path
                  key={k}
                  d={`M0 ${1 + k * 1.75}q40 ${Math.sin(k * i) * 3} 92 0t90 0`}
                  fill="none"
                  stroke={k % 2 ? "#fff" : "#b28c62"}
                  strokeWidth={0.65 + (k % 3) * 0.3}
                  opacity={k % 2 ? 0.24 : 0.11}
                />
              ))}
            </g>
          ),
        )}
      </pattern>
      <pattern id="tiles" width="35" height="35" patternUnits="userSpaceOnUse">
        <rect
          width="35"
          height="35"
          fill="#e7e9e6"
          stroke="#c9cecb"
          strokeWidth="1.3"
        />
      </pattern>
      <pattern id="deck" width="16" height="40" patternUnits="userSpaceOnUse">
        <rect width="16" height="41" fill="#d5d0c6" />
        <path d="M1 0V40" stroke="#b3ac9e" strokeWidth="1.5" />
      </pattern>
      <pattern
        id="measureGrid"
        width="25"
        height="25"
        patternUnits="userSpaceOnUse"
      >
        <path d="M0 25V0H25" stroke="#567468" strokeWidth="1.2" fill="none" />
      </pattern>
      <filter
        id="lift"
        x="-40%"
        y="-40%"
        width="180%"
        height="180%"
        colorInterpolationFilters="sRGB"
      >
        <feDropShadow
          dx="2"
          dy="4"
          stdDeviation="4"
          floodColor="#462d16"
          floodOpacity=".27"
        />
      </filter>
      <filter
        id="shade"
        x="-30%"
        y="-40%"
        width="160%"
        height="180%"
        colorInterpolationFilters="sRGB"
      >
        <feDropShadow
          dx="2"
          dy="5"
          stdDeviation="7"
          floodColor="#51462e"
          floodOpacity=".23"
        />
      </filter>
    </defs>
  );
}
const shell = globalThis.L_HOME_MEASURED
  ? `M-409 0H670V7H780V95H813V409H670V412H494V342.5H${corner + 7}V${wideWall + 7}H0V377.5H-409Z`
  : "M-409 0H670V7H780V95H813V409H670V412H494V342.5H350V377.5H-409Z";
function Base({ grid }) {
  const t = useText();
  return (
    <>
      <path d={shell} fill="url(#wood)" filter="url(#shade)" />
      <path fill="url(#deck)" d="M670 7H780V95H813V409H670Z" />
      <path d="M-409 0H0V180H-409ZM-409 180h142v150h-142Z" fill="url(#tiles)" />
      {grid && <path d={shell} fill="url(#measureGrid)" opacity=".58" />}
      <g stroke="#878b81" strokeWidth="1.5" fill="#fafaf6" filter="url(#lift)">
        <rect x="-397" y="10" width="131" height="75" rx="5" />
        <rect x="-387" y="18" width="110" height="59" rx="17" fill="#e2ecec" />
        <circle cx="-373" cy="47" r="3.6" fill="#a5b8ba" />
        <rect x="-241" y="10" width="63" height="62" rx="4" />
        <circle cx="-209" cy="41" r="21" fill="#c4cfce" />
        <circle cx="-209" cy="41" r="16" fill="#e6eeef" />
        <rect x="-170" y="9" width="71" height="55" rx="4" />
        <ellipse cx="-135" cy="38" rx="25" ry="17" fill="#e7edeb" />
        <rect x="-139" y="11" width="8" height="16" rx="2" fill="#a4abaa" />
        <rect x="-77" y="10" width="60" height="25" rx="5" />
        <rect x="-71" y="34" width="48" height="62" rx="23" />
        <ellipse cx="-47" cy="62" rx="16" ry="22" fill="#edf1f0" />
        <rect
          x="5"
          y="4"
          width={globalThis.L_HOME_MEASURED ? pier[0] - 5 : 217}
          height={globalThis.L_HOME_MEASURED ? returnDepth + 3 : 65}
          rx="2"
          fill="#f9f6ed"
        />
        <rect x="22" y="15" width="71" height="44" rx="5" fill="#bbc6c5" />
        <rect x="29" y="18" width="58" height="36" rx="6" fill="#d8e0dd" />
        <rect x="53" y="11" width="7" height="20" rx="3" fill="#abb5af" />
        <rect x="156" y="12" width="56" height="49" rx="3" fill="#565d5e" />
        {[171, 196].map((x) => (
          <g key={x} stroke="#d8d7ce" fill="none">
            <circle cx={x} cy="36" r="10" />
            <circle cx={x} cy="36" r="5" />
          </g>
        ))}
        <rect x="678" y="39" width="80" height="49" rx="5" fill="#f1efe9" />
        {Array.from({ length: 12 }, (_, i) => (
          <path d={`M${687 + i * 5.5} 47v32`} key={i} />
        ))}
      </g>
      {fixed
        .filter((b) => b[4] === "closet")
        .map(([x, y, w, h]) => (
          <g key={x} stroke="#998975" strokeWidth="1.4">
            <rect x={x} y={y} width={w} height={h} fill="#dfc7a8" />
            <path d={`M${x} ${y}l${w} ${h}m0 -${h}l-${w} ${h}`} opacity=".47" />
            <path d={`M${x} ${y + 2}h${w}`} strokeWidth="4" />
          </g>
        ))}
      <g stroke="#726d60" fill="none" strokeWidth="1.6">
        <path d="M-409 204H-495A86 86 0 0 0 -409 290 M501 342v-55A55 55 0 0 1 556 342A55 55 0 0 1 611 287V342 M-87 211H-154A67 67 0 0 0 -87 278 M-212 182V255A73 73 0 0 0 -139 182" />
        <path
          d="M-409 204H-495 M501 342v-55M611 342v-55M-87 211H-154M-212 182V255"
          strokeWidth="4"
        />
        <g
          transform={
            globalThis.L_HOME_MEASURED
              ? `translate(0 ${hingeY})`
              : "translate(0 303)"
          }
        >
          <path d="M0 0H85A85 85 0 0 0 0 -85" />
          <path d="M0 0H85" strokeWidth="4" />
        </g>
        <path d="M-257 69v75 M-252 70v74" strokeWidth="2" />
        <path d="M664 114V343H676V114Z" fill="#c6e1e3" />
        <path d="M667 115V230H675M673 342V224H664" strokeWidth="3" />
      </g>
      <g fill={wall}>
        {solid.map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} />
        ))}
      </g>
      <g
        textAnchor="middle"
        fontFamily="sans-serif"
        fontSize="16"
        fill="#5f615b"
        fontWeight="500"
      >
        {[
          [-334, 150, "浴室"],
          [-178, 131, "洗面室"],
          [-45, 139, "卫生间"],
          [-334, 267, "玄关"],
          [-191, 350, "收纳"],
          [-69, 350, "衣柜"],
          [580, 381, "衣柜"],
          [737, 183, "阳台"],
        ].map(([x, y, text]) => (
          <text key={x} x={x} y={y}>
            {t(text)}
          </text>
        ))}
      </g>
    </>
  );
}
function Dim({ x, y, length, vertical = false }) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${vertical ? -90 : 0})`}
      stroke="#808b88"
      strokeWidth="1.1"
      fill="none"
    >
      <path
        d={`M0 -10v26 M0 0H${length}m0 -10v26 M-5 5l10 -10M${length - 5} 5l10 -10`}
      />
      <text
        x={length / 2}
        y={-10}
        textAnchor="middle"
        fill="#596361"
        stroke="none"
        fontSize="17"
        fontFamily="Arial,sans-serif"
        fontWeight="500"
      >
        {length} cm
      </text>
    </g>
  );
}
function Dimensions() {
  const t = useText();
  if (globalThis.L_HOME_MEASURED)
    return (
      <g pointerEvents="none">
        <Dim x={kitchenEnd} y={-46} length={divider - kitchenEnd} />
        <Dim x={divider} y={-46} length={column - divider} />
        <text x={34} y={405} fontSize={16} textAnchor="middle" fill="#205b86">
          {t(`门后 ${behindDoor} cm`, `ドア裏 ${behindDoor} cm`)}
        </text>
        <Dim x={doorEnd} y={439} length={corner - doorEnd} />
        <Dim x={854} y={wideWall} length={clearWidth} vertical />
        <Dim x={854} y={side + returnDepth} length={returnDepth} vertical />
        <Dim x={907} y={wideWall} length={wideWall - side} vertical />
        <g fill="#935121" fontSize="16" textAnchor="middle">
          <text x={(kitchenEnd + column) / 2} y={-14}>
            {t(
              "橙线内净高 200 cm（范围估算）",
              "右側の有効高さ 200 cm（範囲は推定）",
            )}
          </text>
          <text x={(doorEnd + corner) / 2} y={474}>
            {t("门扇至墙角", "開いたドアから壁の角まで")}
          </text>
        </g>
        <path
          d={`M${kitchenEnd} -8V-45 M${column} -8V-45 M${doorEnd} ${hingeY + 2}V430 M${corner} ${wideWall}V430`}
          stroke="#935121"
          strokeDasharray="5 5"
          fill="none"
        />
      </g>
    );

  if (globalThis.L_HOME_LDK)
    return (
      <>
        <Dim x={0} y={1000} length={550} />
        <Dim x={-61} y={815} length={815} vertical />
      </>
    );
  return (
    <g>
      <Dim x={-409} y={-46} length={409} />
      <Dim x={0} y={-46} length={670} />
      <Dim x={670} y={-46} length={112.5} />
      <Dim x={-520} y={377.5} length={377.5} vertical />
      <Dim x={0} y={459} length={350} />
      <Dim x={350} y={459} length={144} />
      <Dim x={494} y={459} length={176} />
      <Dim x={858} y={342.5} length={342.5} vertical />
    </g>
  );
}
function Distance({ a, b, label }) {
  const x = (a[0] + b[0]) / 2,
    y = (a[1] + b[1]) / 2,
    width = label.length * 10 + 14;
  return (
    <g pointerEvents="none">
      <path
        d={`M${a}L${b}`}
        stroke={accent}
        strokeWidth="2.2"
        strokeDasharray="5 3"
      />
      {[a, b].map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r="4"
          fill="white"
          stroke={accent}
          strokeWidth="2"
        />
      ))}
      <rect
        x={x - width / 2}
        y={y - 13}
        width={width}
        height="26"
        rx="5"
        fill={accent}
      />
      <text
        x={x}
        y={y + 6}
        fill="white"
        textAnchor="middle"
        fontSize="17"
        fontFamily="Arial"
      >
        {label}
      </text>
    </g>
  );
}
function Selection({ f, items }) {
  const [x, y, w, d] = rect(f),
    cx = x + w / 2,
    cy = y + d / 2;
  const [l, r, t, b] = freeSpace(f, items);
  const color = warning(f, items) ? "#c14d2d" : accent;
  return (
    <g pointerEvents="none" data-overlay="">
      <rect
        x={x - 2}
        y={y - 2}
        width={w + 4}
        height={d + 4}
        stroke={color}
        strokeWidth={3}
        fill="none"
      />
      {[
        [x, y],
        [x + w, y],
        [x, y + d],
        [x + w, y + d],
      ].map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={4}
          fill="white"
          stroke={color}
          strokeWidth={2}
        />
      ))}
      {[
        [l, x, cy, x - l, cy],
        [r, x + w, cy, x + w + r, cy],
        [t, cx, y, cx, y - t],
        [b, cx, y + d, cx, y + d + b],
      ].map(
        ([n, x, y, a, b], i) =>
          Number.isFinite(n) &&
          n > 0 && (
            <Distance
              key={i}
              a={[x, y]}
              b={[a, b]}
              label={String(+n.toFixed(2))}
            />
          ),
      )}
    </g>
  );
}
function CurtainPlan({ f }) {
  const { w, d, color } = f;
  return (
    <g pointerEvents="none">
      <path
        d={`M${-w / 2} 0h${w}`}
        stroke="#797568"
        strokeWidth="1.5"
        strokeDasharray="5 3"
      />
      {curtainPanels(f).map(([start, length]) => {
        const n = Math.max(6, Math.round(w / 12) * 2);
        const points = Array.from({ length: n + 1 }, (_, i) => [
          (length * i) / n,
          (i % 2 ? 1 : -1) * d * 0.36,
        ]);
        return (
          <g key={start} transform={`translate(${start - w / 2} 0)`}>
            <rect
              x={0}
              y={-d / 2}
              width={length}
              height={d}
              fill={color}
              stroke="#665d53"
              strokeWidth="1.2"
            />
            <polyline
              points={points.join(" ")}
              fill="none"
              stroke="#443d38"
              strokeWidth="1.4"
              opacity=".62"
            />
          </g>
        );
      })}
    </g>
  );
}

export function Plan({
  items,
  projection,
  route,
  selected,
  dimensions,
  grid,
  measure,
  svgRef,
  camera,
}) {
  const t = useText();
  const { screen, lens, mode } = projectionSettings(projection);
  return (
    <svg
      ref={svgRef}
      viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
      className="plan"
      style={{
        transform: `translate(${camera.x}px,${camera.y}px) scale(${camera.zoom})`,
      }}
      aria-label={t("户型平面图")}
    >
      <Definitions />
      {globalThis.L_HOME_LDK ? <LdkPlan grid={grid} /> : <Base grid={grid} />}
      {dimensions && <Dimensions />}
      {[...items]
        .sort((a, b) => (b.type === "rug") - (a.type === "rug"))
        .map((f) => {
          const [x, y, w, d] = rect(f);
          return (
            <g
              key={f.id}
              data-id={f.id}
              aria-label={displayName(f, t)}
              transform={`translate(${x + w / 2} ${y + d / 2}) rotate(${f.r})`}
            >
              <rect
                x={-f.w / 2}
                y={-f.d / 2}
                width={f.w}
                height={f.d}
                fill="none"
                pointerEvents="all"
              />
              {f.type === "curtain" ? (
                <>
                  <CurtainPlan f={f} />
                  <path
                    d={`M${-f.w / 2} 0h${f.w}`}
                    stroke="transparent"
                    strokeWidth="13"
                    vectorEffect="non-scaling-stroke"
                    pointerEvents="stroke"
                  />
                </>
              ) : (
                <image
                  href={picture(f, true)}
                  x={-f.w / 2}
                  y={-f.d / 2}
                  width={f.w}
                  height={f.d}
                  preserveAspectRatio="none"
                  filter={f.type === "rug" ? undefined : "url(#lift)"}
                />
              )}
              {globalThis.L_HOME_MEASURED &&
                dimensions &&
                f.model === "NR-B16C1-W" && (
                  <path
                    pointerEvents="none"
                    stroke="#205b86"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                    fill="#3688b3"
                    fillOpacity=".12"
                    d={`M${-f.w / 2} ${f.d / 2}a${f.w} ${f.w} 0 0 0 ${f.w} ${f.w}v${-f.w}Z`}
                  />
                )}
            </g>
          );
        })}
      {globalThis.L_HOME_MEASURED && dimensions && (
        <rect
          pointerEvents="none"
          x={soffit[0]}
          y={soffit[1]}
          width={soffit[2]}
          height={soffit[3]}
          stroke="#a95c21"
          strokeDasharray="7 5"
          strokeWidth="2.2"
          fill="#e39941"
          fillOpacity=".08"
        />
      )}
      {route && (
        <g pointerEvents="none" aria-label={t("阳台通道")}>
          {route.length > 0 ? (
            <g
              fill="none"
              stroke={accent}
              strokeLinejoin="miter"
              strokeLinecap="square"
            >
              <polyline
                points={route.join(" ")}
                strokeWidth={70}
                opacity=".13"
              />
              <polyline
                points={route.join(" ")}
                strokeWidth={3}
                strokeDasharray="7 8"
              />
              <circle
                cx={route.at(-1)[0]}
                cy={route.at(-1)[1]}
                r="6"
                fill={accent}
              />
            </g>
          ) : null}
          <g
            transform={
              globalThis.L_HOME_LDK
                ? "translate(390 865)"
                : globalThis.L_HOME_MEASURED
                  ? "translate(38 -39)"
                  : "translate(110 -29)"
            }
          >
            <rect
              x="-139"
              width="278"
              y="-18"
              height="32"
              rx="7"
              fill={route.length ? accent : "#984431"}
            />
            <text fill="white" textAnchor="middle" fontSize="17" y="4">
              {route.length
                ? t("至阳台 · 70 cm 通道")
                : t("未找到 70 cm 宽的通道")}
            </text>
          </g>
        </g>
      )}
      {projection && (
        <g
          pointerEvents="none"
          fill={accent}
          textAnchor="middle"
          fontSize="16"
          fontFamily="sans-serif"
        >
          {mode === "down" && (
            <path
              d={`M${screen.x - screen.w / 2} ${screen.y}h${screen.w}L${lens.x} ${lens.y}Z`}
              fillOpacity=".08"
              stroke={accent}
              strokeDasharray="6 5"
            />
          )}
          <path
            d={`M${screen.x - screen.w / 2} ${screen.y}h${screen.w}`}
            stroke={accent}
            strokeWidth="5"
            strokeDasharray={mode === "up" ? "7 4" : undefined}
          />
          <rect
            x={screen.x - 90}
            y={screen.y + 10}
            width="180"
            height="25"
            rx="5"
          />
          <text x={screen.x} y={screen.y + 28} fill="white">
            {mode === "up" ? t("幕布已收起") : t("80 英寸幕布")}
          </text>
          <rect x={lens.x - 62} y={lens.y} width="124" height="24" rx="5" />
          <text x={lens.x} y={lens.y + 17} fill="white">
            {t("投影机")}
          </text>
        </g>
      )}
      {selected && <Selection f={selected} items={items} />}
      {measure && (
        <Distance
          a={measure.a}
          b={measure.b}
          label={
            Math.hypot(
              measure.b[0] - measure.a[0],
              measure.b[1] - measure.a[1],
            ).toFixed(1) + " cm"
          }
        />
      )}
    </svg>
  );
}
