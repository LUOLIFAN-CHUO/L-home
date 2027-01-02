import { ldkIdeas } from "./ldkIdeas";
import { useText } from "./i18n";
import { useEffect, useRef } from "react";
import { X, Plus, ExternalLink } from "lucide-react";
import {
  measuredIdeas,
  homeIdea,
  vanityIdea,
  curtainIdeas,
  middleIdeas,
  compactIdeas,
  balconyIdeas,
  cinemaIdeas,
  ideas,
  projectionIdea,
} from "./ideas";
import { scene } from "./models";
import { draw } from "./render";

function Preview({ idea }) {
  const t = useText();
  const ref = useRef(null);
  useEffect(() => {
    function renderPreview() {
      draw(ref.current, scene(idea.furniture(), false, idea.projection), {
        pitch: 1.06,
        yaw:
          idea === vanityIdea || idea.projection?.side === "south"
            ? Math.PI - 0.18
            : -0.18,
        padding: 0.034,
      });
    }
    if (!window.IntersectionObserver || idea === vanityIdea) {
      const task = setTimeout(renderPreview, 0);
      return () => clearTimeout(task);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || !ref.current) return;
        observer.disconnect();
        renderPreview();
      },
      { rootMargin: "120px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [idea]);
  return (
    <canvas
      width="760"
      height={globalThis.L_HOME_LDK ? 868 : 328}
      ref={ref}
      aria-label={t(idea.name + "示意图", t(idea.name) + "の完成イメージ")}
    />
  );
}

export default function StudyIdeas({ close, choose }) {
  const t = useText();
  const dialog = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  return (
    <dialog
      className="study"
      ref={dialog}
      aria-label={t("双人学习布局")}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <section>
        <div className="between">
          <h2>{t("双人学习布局")}</h2>
          <button aria-label={t("关闭参考布局")} onClick={close}>
            <X size={20} />
          </button>
        </div>
        <p>
          {globalThis.L_HOME_MEASURED
            ? t(
                "各方案都保留双桌、140 cm 床和梳妆台。厨房侧橙色虚线内净高 200 cm，沿墙范围暂估。拉开隔断帘可去阳台。",
                "各案とも机2台、幅140 cmのベッドとドレッサーを配置。オレンジの破線内は有効高さ200 cmで、奥行きは推定です。カーテンを開けるとバルコニーに出られます。",
              )
            : globalThis.L_HOME_LDK
              ? t(
                  "两种方案都可在左上角切换。点击「使用方案」会另存一份，保留原来的调整。",
                  "左上で2案を切り替えられます。「この案を使う」で別のプランとして追加できます。",
                )
              : t(
                  "前两套都用一道拉帘分出窗边卧室，第一套在冰箱旁增加了梳妆台和坐凳。可在画布下方切换开合。选用后会新建方案，保留原有布局。",
                  "最初の2案では窓際の寝室をカーテンで仕切ります。最初の案は冷蔵庫の隣にドレッサーとスツールを置いた例です。カーテンは画面下で開閉できます。選んだ案は新しいプランとして追加され、今の配置も残ります。",
                )}
        </p>
        <div className="ideas">
          {(globalThis.L_HOME_MEASURED
            ? measuredIdeas
            : globalThis.L_HOME_LDK
              ? ldkIdeas
              : [
                  vanityIdea,
                  homeIdea,
                  ...curtainIdeas,
                  ...middleIdeas,
                  ...compactIdeas,
                  ...balconyIdeas,
                  projectionIdea,
                  ...cinemaIdeas,
                  ...ideas,
                ]
          ).map((idea) => (
            <article key={idea.name}>
              <Preview idea={idea} />
              <div className="between">
                <h3>{t(idea.name)}</h3>
                <button
                  className="primary"
                  onClick={() => choose(idea)}
                  aria-label={t("使用" + idea.name, t(idea.name) + "を使う")}
                >
                  <Plus size={16} />
                  {t("使用方案")}
                </button>
              </div>
              <p>{t(idea.description, idea.descriptionJa)}</p>
              {idea.url && (
                <a href={idea.url} target="_blank" rel="noopener noreferrer">
                  {t(idea.source)} <ExternalLink size={13} />
                </a>
              )}
            </article>
          ))}
        </div>
      </section>
    </dialog>
  );
}
