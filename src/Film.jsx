import React, { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { ArrowDown, ArrowUpRight, ChevronsRight } from "lucide-react";
import { scenes, number } from "./scenes";
gsap.registerPlugin(ScrollTrigger);

const portraits = import.meta.glob("/public/optimized/portrait/*.mp4", {
  query: "?url",
});
const clamp = gsap.utils.clamp(0, 1);
function Frame({ scene: s, mobile, still, position }) {
  const [uhd, setUhd] = useState(true);
  const video = useRef(null);
  const [status, set] = useState("loading");
  const [percent, progress] = useState(null);
  const [attempt, retry] = useState(0);
  const portrait = mobile && portraits["/public/optimized/portrait/" + s.file];
  useLayoutEffect(() => {
    if (still) return;
    const v = video.current;
    let timer,
      ready = false,
      dead = false;
    set("loading");
    progress(null);
    function fail() {
      if (dead) return;
      if (uhd && !portrait) {
        dead = true;
        setUhd(false);
        return;
      }
      if (portrait && v.src.includes("/portrait/")) {
        v.classList.remove("vertical");
        v.src = "./optimized/" + s.file;
        return;
      }
      set("error");
      dead = true;
    }
    function sync() {
      if (dead || v.seeking || !Number.isFinite(v.duration) || !v.duration)
        return;
      const last = Math.min(s.end ?? Infinity, v.duration - 1 / 24);
      const first = s.start < last ? s.start : 0;
      const target =
        first + clamp(position.current - (s.id - 1)) * (last - first);
      if (Math.abs(v.currentTime - target) > 1 / 48) {
        v.currentTime = target;
      } else if (!ready && v.readyState >= 2) {
        ready = true;
        clearTimeout(timer);
        set("ready");
      }
    }
    v.onprogress = () => {
      if (!ready && v.duration) {
        let t = 0;
        for (let j = 0; j < v.buffered.length; j++)
          t += v.buffered.end(j) - v.buffered.start(j);
        progress(Math.min(100, Math.round((100 * t) / v.duration)));
      }
    };
    v.onloadedmetadata = v.onloadeddata = v.oncanplay = v.onseeked = sync;
    v.onerror = fail;
    v.sync = sync;
    v.classList.toggle("vertical", Boolean(portrait));
    v.src =
      "./optimized/" + (portrait ? "portrait/" : uhd ? "4k/" : "") + s.file;
    timer = setTimeout(fail, 20000);
    return () => {
      dead = true;
      clearTimeout(timer);
      v.onprogress =
        v.onloadedmetadata =
        v.onloadeddata =
        v.oncanplay =
        v.onseeked =
        v.onerror =
        v.sync =
          null;
      v.removeAttribute("src");
      v.load();
    };
  }, [s, still, mobile, attempt, position, portrait, uhd, setUhd]);
  return (
    <>
      <div className="art" style={{ backgroundImage: "url(" + s.poster + ")" }}>
        {!still && (
          <video
            ref={video}
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            style={{ opacity: status === "ready" ? 1 : 0 }}
          />
        )}
      </div>
      {!still && status !== "ready" && (
        <div className="load" role="status">
          {status === "error" ? (
            <button onClick={() => retry(attempt + 1)}>
              Film unavailable · Retry
            </button>
          ) : percent === null ? (
            "Preparing film…"
          ) : (
            percent + "% buffered"
          )}
        </div>
      )}
    </>
  );
}

export default function Film({ controls, active, onActive, onShop, locked }) {
  const root = useRef(),
    position = useRef(0);
  const [mobile, setMobile] = useState(
    matchMedia("(max-aspect-ratio: 4/5)").matches,
  );
  const [reduce, setReduce] = useState(
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const still =
    reduce || navigator.connection?.saveData || navigator.deviceMemory <= 2;
  useLayoutEffect(() => {
    const portrait = matchMedia("(max-aspect-ratio: 4/5)"),
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setMobile(portrait.matches);
      setReduce(motion.matches);
    };
    for (const q of [portrait, motion]) q.addEventListener("change", update);
    return () => {
      for (const q of [portrait, motion])
        q.removeEventListener("change", update);
    };
  }, []);
  useLayoutEffect(() => {
    const el = root.current;
    const layers = [...el.querySelectorAll(".scene")];
    const bar = el.querySelector(".bar");
    const lenis = new Lenis({ smoothWheel: !reduce, lerp: 0.14 });
    lenis.on("scroll", ScrollTrigger.update);
    let raf,
      prev = -1;
    function tick(time) {
      lenis.raf(time);
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    function draw(p) {
      position.current = p;
      const current = Math.min(6, Math.floor(p + 0.08));
      if (current !== prev) {
        onActive(current);
        prev = current;
      }
      bar.style.transform = "scaleX(" + p / 7 + ")";
      layers.forEach((layer, i) => {
        const t = p - i;
        layer.style.opacity =
          t > 1.001 ? 0 : i === 0 ? 1 : clamp((t + 0.16) / 0.16);
        if (t < -0.17 || t > 1.01) return;
        layer.querySelector("video")?.sync?.();
        const copy = layer.querySelector(".copy");
        copy.style.opacity = i === 6 ? 1 : 1 - clamp((t - 0.68) / 0.29);
        if (reduce) return;
        const k = clamp((t + 0.08) / 0.32);
        copy.style.transform = [
          "scale(" + (1 + t * 0.055) + ")",
          "translateX(" + -75 * (1 - k) + "px)",
          "translateY(" + Math.cos(t * 5) * 18 + "px)",
          "translateY(" + (1 - k) * 35 + "px)",
          "rotate(" + -4 * (1 - k) + "deg) scale(" + (0.86 + 0.14 * k) + ")",
          "perspective(700px) translateZ(" + -160 * (1 - k) + "px)",
          "scale(" + (1.08 - 0.08 * k) + ")",
        ][i];
        if (i === 3)
          copy.querySelector("em").style.transform =
            "translateY(" + 45 * (1 - clamp(k * 1.6 - 0.6)) + "px)";
      });
    }
    const timeline = { p: 0 };
    const tween = gsap.to(timeline, {
      p: 7,
      ease: "none",
      onUpdate: () => draw(timeline.p),
      scrollTrigger: {
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        scrub: reduce ? true : 0.16,
        invalidateOnRefresh: true,
      },
    });
    const shop = ScrollTrigger.create({
      trigger: "#product",
      start: "top 8%",
      onToggle: (self) => onShop(self.isActive || self.progress === 1),
      end: "bottom top",
    });
    draw(timeline.p);
    controls.current = {
      lenis,
      go(n) {
        lenis.start();
        const st = tween.scrollTrigger;
        lenis.scrollTo(
          n === 7
            ? document.querySelector("#product")
            : st.start + ((st.end - st.start) * n) / 7,
          {
            immediate: reduce,
            duration: n === 7 ? 1.1 : 1.45,
            easing: (x) => 1 - (1 - x) ** 3,
          },
        );
      },
    };
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      shop.kill();
      tween.scrollTrigger.kill();
      tween.kill();
    };
  }, [reduce, controls, onActive, onShop]);
  useLayoutEffect(() => {
    const l = controls.current.lenis;
    locked ? l.stop() : l.start();
  }, [locked, reduce]);
  const go = (n) => controls.current.go(n);
  return (
    <section
      className={"story" + (still ? " still" : "")}
      ref={root}
      aria-label="Essence of Luxury"
    >
      <div className="stage">
        {scenes.map((s, i) => (
          <div
            key={s.slug}
            className={"scene s" + s.id}
            aria-hidden={active !== i}
            style={{
              "--ink": s.ink,
              "--bg": s.bg,
              "--x": s.x + "%",
              backgroundColor: s.bg,
              opacity: i === 0 ? 1 : 0,
            }}
          >
            {Math.abs(active - i) <= 1 && (
              <Frame
                scene={s}
                mobile={mobile}
                still={still}
                position={position}
              />
            )}
            <div className="copy" inert={active !== i}>
              <h1>
                {s.line}
                <em>{s.italic}</em>
              </h1>
              <div className="ornament">
                <i />
              </div>
              <div className="perfume">J'ADORE</div>
              <div className="kind">Eau de Parfum</div>
              <div className="actions">
                {i === 0 && (
                  <button className="explore" onClick={() => go(1.2)}>
                    Explore experience <ArrowDown size={15} />
                  </button>
                )}
                <button className="discover" onClick={() => go(7)}>
                  Discover fragrance <ArrowUpRight size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
        <nav className="dots" aria-label="Chapters">
          {scenes.map((s, i) => (
            <button
              key={s.slug}
              aria-label={s.name}
              title={s.name}
              aria-current={i === active}
              onClick={() => go(i ? i + 0.24 : 0)}
            >
              <span style={{ background: s.dot }} />
            </button>
          ))}
        </nav>
        <div className="foot">
          <div className="chapter">
            <b>{number(active + 1)}</b>
            <span>/</span>07 <i />
            {scenes[active].name}
          </div>
          <button
            className="scroll"
            onClick={() => go(active === 6 ? 7 : active + 1.24)}
          >
            <span className="mouse" /> Scroll to explore
          </button>
          <button onClick={() => go(7)}>
            Skip experience <ChevronsRight size={16} />
          </button>
        </div>
        <div className="track">
          <div className="bar" />
        </div>
      </div>
    </section>
  );
}
