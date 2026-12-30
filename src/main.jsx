import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Heart,
  ShoppingBag,
  Plus,
  Minus,
  X,
  Volume2,
  VolumeX,
  ArrowUp,
  Check,
} from "lucide-react";
import Film from "./Film";
import { scenes, number } from "./scenes";
import "@fontsource/bodoni-moda/latin-400.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "./style.css";

const prices = { 30: 8500, 50: 12500, 100: 17500 };
const price = (n) => "₹" + n.toLocaleString("en-IN");
function useSaved(key, initial) {
  const [value, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("tv-dior-" + key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("tv-dior-" + key, JSON.stringify(value));
    } catch {}
  }, [value, key]);
  return [value, set];
}
function Quantity({ value, set }) {
  return (
    <div className="quantity">
      <button
        aria-label="Decrease quantity"
        disabled={value <= 1}
        onClick={() => set(value - 1)}
      >
        <Minus />
      </button>
      {value}
      <button
        aria-label="Increase quantity"
        disabled={value >= 99}
        onClick={() => set(value + 1)}
      >
        <Plus />
      </button>
    </div>
  );
}
function Drawer({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      data-lenis-prevent
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <div className="row">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function Photo({ scene, large = false }) {
  return (
    <div
      className={"photo " + (large ? "large" : "")}
      style={{ backgroundColor: scene.bg }}
    >
      <img
        loading="lazy"
        className={"pic" + scene.id}
        style={{ left: "50%", transform: "translateX(-" + scene.x + "%)" }}
        src={scene.poster}
        alt={large ? "J'adore in " + scene.name : ""}
      />
    </div>
  );
}
function App() {
  const controls = useRef(),
    audio = useRef();
  const [sound, toggle] = useState(false);
  const [active, activate] = useState(0);
  const [shop, setShop] = useState(false);
  const [panel, open] = useState("");
  const [size, select] = useSaved("size", "50");
  const [qty, setQty] = useState(1);
  const [bag, save] = useSaved("bag", {});
  const [wish, like] = useSaved("wish", false);
  const [photo, show] = useState(0);
  const entries = Object.entries(bag).filter(([s, q]) => prices[s] && q > 0);
  const count = entries.reduce((sum, [, q]) => sum + q, 0);
  const total = entries.reduce((sum, [s, q]) => sum + prices[s] * q, 0);
  const update = (s, q) => save({ ...bag, [s]: Math.min(q, 99) });
  const go = (n) => {
    open("");
    requestAnimationFrame(() => controls.current.go(n));
  };
  useEffect(() => {
    const a = audio.current;
    if (!sound || shop) {
      a.pause();
      return;
    }
    a.src = "./audio/" + (active + 1) + ".m4a";
    a.volume = 0.48;
    a.play().catch((e) => {
      if (e.name !== "AbortError") toggle(false);
    });
  }, [sound, active, shop]);
  const gallery = [scenes[0], scenes[2], scenes[6]];
  return (
    <main className={shop || scenes[active].light ? "light" : ""}>
      <audio loop ref={audio} />
      <header className={shop ? "paper" : ""}>
        <button className="menu" aria-label="Menu" onClick={() => open("Menu")}>
          <i />
          <span>Menu</span>
        </button>
        <button className="logo" onClick={() => go(0)}>
          DIOR
        </button>
        <div className="tools">
          {!shop && (
            <button
              className="sound"
              aria-label="Sound"
              aria-pressed={sound}
              onClick={() => toggle(!sound)}
            >
              {sound ? <Volume2 /> : <VolumeX />}
              <span>Sound {sound ? "on" : "off"}</span>
            </button>
          )}
          <button
            aria-label="Shopping bag"
            className="bag"
            onClick={() => open("Shopping bag")}
          >
            <ShoppingBag />
            {count > 0 && <sup>{count}</sup>}
          </button>
        </div>
      </header>
      <Film
        controls={controls}
        active={active}
        onActive={activate}
        onShop={setShop}
        locked={!!panel}
      />
      <section id="product">
        <div className="gallery">
          <Photo scene={gallery[photo]} large />
          <div>
            {gallery.map((s, i) => (
              <button
                key={i}
                aria-label={"View " + s.name}
                aria-pressed={photo === i}
                onClick={() => show(i)}
              >
                <Photo scene={s} />
              </button>
            ))}
          </div>
        </div>
        <div className="info">
          <div className="row">
            <h2>J'ADORE</h2>
            <button
              aria-label="Wishlist"
              aria-pressed={wish}
              onClick={() => like(!wish)}
            >
              <Heart fill={wish ? "currentColor" : "none"} />
            </button>
          </div>
          <div className="kind">Eau de Parfum</div>
          {wish && <small>Saved to your wishlist</small>}
          <p>
            Ylang-ylang opens into the soft, honeyed petals of Damascus rose.
            Jasmine brings a luminous finish to this floral bouquet.
          </p>
          <div className="row">
            Bottle size<strong>{price(prices[size])}</strong>
          </div>
          <div className="sizes">
            {Object.keys(prices).map((s) => (
              <button
                key={s}
                aria-pressed={s === size}
                onClick={() => select(s)}
              >
                {s} ml
              </button>
            ))}
          </div>
          <div className="row">
            <Quantity value={qty} set={setQty} />
            <button
              className="buy"
              onClick={() => {
                update(size, (bag[size] || 0) + qty);
                open("Shopping bag");
                setQty(1);
              }}
            >
              Add to bag · {price(prices[size] * qty)}
            </button>
          </div>
          <p>
            <small>Concept store · Demo prices and checkout</small>
          </p>
          <details>
            <summary>How to wear</summary>
            <p>
              Mist lightly over the neck and wrists. Let the fragrance settle
              without rubbing.
            </p>
          </details>
        </div>
      </section>
      <footer>
        Independent, unofficial concept by Tejas Visuals. No affiliation with
        Dior.
        <button onClick={() => go(0)}>
          Back to top <ArrowUp size={15} />
        </button>
      </footer>
      {panel && (
        <Drawer key={panel} title={panel} close={() => open("")}>
          {panel === "Menu" ? (
            <>
              {scenes.map((s, i) => (
                <button
                  className="link"
                  key={s.slug}
                  onClick={() => go(i ? i + 0.24 : 0)}
                >
                  <span style={{ background: s.dot }} />
                  {number(i + 1)}　{s.name}
                </button>
              ))}
              <button className="buy" onClick={() => go(7)}>
                Discover J'adore
              </button>
              {wish && (
                <button className="link" onClick={() => go(7)}>
                  <Heart size={17} /> Wishlist · J'adore
                </button>
              )}
            </>
          ) : panel === "Order confirmed" ? (
            <>
              <Check />
              <p>
                Your demo order is complete. No payment was taken and nothing
                will be shipped.
              </p>
              <button className="buy" onClick={() => go(0)}>
                Return to experience
              </button>
            </>
          ) : count === 0 ? (
            <>
              <p>Your bag is empty.</p>
              <button className="buy" onClick={() => go(7)}>
                Discover fragrance
              </button>
            </>
          ) : (
            <>
              {entries.map(([s, q]) => (
                <div key={s} className="item">
                  <Photo scene={scenes[0]} />
                  <div>
                    J'adore · {s} ml<p>{price(prices[s] * q)}</p>
                    {panel === "Shopping bag" ? (
                      <div className="row">
                        <Quantity value={q} set={(n) => update(s, n)} />
                        <button onClick={() => update(s, 0)}>Remove</button>
                      </div>
                    ) : (
                      "Quantity " + q
                    )}
                  </div>
                </div>
              ))}
              <p className="row">
                Total <strong>{price(total)}</strong>
              </p>
              {panel === "Shopping bag" ? (
                <>
                  <button className="buy" onClick={() => open("Demo checkout")}>
                    Demo checkout
                  </button>
                  <button className="link" onClick={() => go(7)}>
                    Continue shopping
                  </button>
                </>
              ) : (
                <>
                  <p>
                    This is a simulation. No payment or delivery details are
                    required.
                  </p>
                  <button
                    className="buy"
                    onClick={() => {
                      save({});
                      open("Order confirmed");
                    }}
                  >
                    Place demo order
                  </button>
                  <button className="link" onClick={() => open("Shopping bag")}>
                    Edit bag
                  </button>
                </>
              )}
            </>
          )}
        </Drawer>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
