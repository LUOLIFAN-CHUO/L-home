import { useText } from "./i18n";
import { walls, fixtures } from "./ldk";

export function LdkPlan({ grid }) {
  const t = useText();
  return (
    <>
      <rect width="550" height="815" fill="url(#wood)" filter="url(#shade)" />
      <rect y="815" width="550" height="98" fill="url(#deck)" />
      <path
        d="M218 0H550V345H305V90H218Z M305 340h50v50h-50Z"
        fill="url(#tiles)"
      />
      <rect x="415" y="7" width="128" height="73" fill="#b5bbb7" />
      {grid && (
        <rect width="550" height="910" fill="url(#measureGrid)" opacity=".6" />
      )}
      <g stroke="#888e86" strokeWidth="1.6" fill="#fffdf6" filter="url(#lift)">
        <rect x="155" y="7" width="60" height="262" rx="2" />
        <rect x="160" y="16" width="50" height="63" rx="3" fill="#56605d" />
        {[
          [175, 32],
          [175, 62],
          [196, 47],
        ].map(([x, y]) => (
          <circle
            key={y}
            cx={x}
            cy={y}
            r="10"
            fill="none"
            stroke="#dddcd2"
            strokeWidth="2"
          />
        ))}
        <rect x="161" y="154" width="45" height="73" rx="6" fill="#bed0cf" />
        <rect x="166" y="159" width="35" height="63" rx="5" fill="#dce9e8" />
        <path d="M211 187h-14" strokeWidth="5" />
        <rect x="346" y="103" width="64" height="64" rx="3" />
        <circle cx="378" cy="135" r="22" fill="#c4cfce" />
        <circle cx="378" cy="135" r="16" fill="#e6eeef" />
        <rect x="309" y="342" width="44" height="45" rx="4" />
        <ellipse cx="331" cy="364" rx="16" ry="14" fill="#e6eeef" />
        <rect x="427" y="85" width="112" height="73" rx="6" />
        <rect x="434" y="91" width="98" height="60" rx="14" fill="#deedeb" />
        <rect x="514" y="275" width="24" height="58" rx="4" />
        <rect x="461" y="280" width="58" height="48" rx="22" />
        <ellipse cx="487" cy="304" rx="17" ry="15" fill="#edf1f0" />
        <rect x="58" y="840" width="80" height="38" rx="4" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M${65 + i * 6} 846v26`} />
        ))}
      </g>
      {fixtures
        .filter((b) => b[4] === "closet")
        .map(([x, y, w, h]) => (
          <g key={x} stroke="#a08a70" fill="#e2c8a9" strokeWidth="1.5">
            <rect x={x} y={y} width={w} height={h} />
            <path d={`M${x} ${y}l${w} ${h}m0 -${h}l-${w} ${h}`} opacity=".5" />
          </g>
        ))}
      <g stroke="#796f60" fill="none" strokeWidth="1.6">
        <path d="M310 146v74m4-74v74M419 167l25 40-25 40 M228 0V-80A80 80 0 0 1 308 0 M300 295V380A85 85 0 0 1 215 295 M298 430V485A55 55 0 0 0 353 430 M361 430l12 40 12-40H519l12 40 12-40 M415 325H353A62 62 0 0 1 415 263" />
        <path
          d="M228 0V-80M300 295V380M298 430V485M415 325H353"
          strokeWidth="4"
        />
        <path d="M55 809H458V821H55Z" fill="#c0ddde" />
        <path
          d="M55 813h111v8M271 817H161v-8 M279 813h91v8M458 817h-91v-8"
          strokeWidth="3"
        />
        <path d="M275 430V780" strokeWidth="2" strokeDasharray="7 5" />
        <path d="M267 516h16M267 604h16M267 692h16" strokeWidth="3" />
      </g>
      <g fill="#414846">
        {walls.map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} />
        ))}
      </g>
      <g
        fontFamily="sans-serif"
        fontSize="17"
        fontWeight="500"
        textAnchor="middle"
        fill="#515954"
      >
        {[
          [266, 55, "玄关"],
          [365, 209, "洗面室"],
          [483, 213, "浴室"],
          [451, 396, "衣柜"],
          [190, 876, "阳台"],
        ].map(([x, y, name]) => (
          <text key={name} x={x} y={y}>
            {t(name)}
          </text>
        ))}
        <text x="455" y="-38" fill="#69736f">
          {t("公共走廊", "共用廊下")}
        </text>
        <text x="275" y="955" fontSize="15">
          {t(
            "1LDK   ·   图纸估算，尺寸请现场复核",
            "1LDK   ·   図面からの概算です。現地で採寸してください",
          )}
        </text>
      </g>
    </>
  );
}
