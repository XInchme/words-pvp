// components.jsx — presentational + interactive pieces (RU)
const { useRef, useState, useEffect } = React;

/* ---------------- Top bar ---------------- */
function TopBar({ gems, onBuy, onMenu, onExit, menuOpen, round, totalRounds }) {
  return (
    <div className="topbar">
      <div className="gems">
        <Icons.gem style={{ width: 26, height: 26, color: "var(--gem)" }} />
        <span className="count fred">{gems}</span>
        <button className="plus" onClick={onBuy} aria-label="Купить самоцветы"><Icons.plus style={{ width: 18, height: 18 }} /></button>
      </div>

      <div className="roundbadge">
        <span className="rb-label fred">РАУНД {round} <span className="rb-of">/ {totalRounds}</span></span>
        <div className="rb-dots">
          {Array.from({ length: totalRounds }).map((_, i) => (
            <span key={i} className={"rb-dot" + (i + 1 < round ? " done" : i + 1 === round ? " cur" : "")} />
          ))}
        </div>
      </div>

      <div className="top-right">
        <button className={"icon-btn" + (menuOpen ? " armed" : "")} onClick={onMenu} aria-label="Меню"><Icons.menu /></button>
        <button className="icon-btn exit" onClick={onExit} aria-label="Выход"><Icons.exit /></button>
      </div>
    </div>
  );
}

function MenuPopover({ settings, onToggle, onSupport }) {
  return (
    <div className="popover" onClick={(e) => e.stopPropagation()}>
      <div className="row" onClick={() => onToggle("sound")}>
        <Icons.sound /> <span>Звук</span>
        <div className={"switch" + (settings.sound ? " on" : "")} />
      </div>
      <div className="row" onClick={() => onToggle("music")}>
        <Icons.music /> <span>Музыка</span>
        <div className={"switch" + (settings.music ? " on" : "")} />
      </div>
      <div className="row" onClick={onSupport}>
        <Icons.support /> <span>Поддержка</span>
      </div>
      <div className="row" onClick={onSupport}>
        <Icons.settings /> <span>Настройки</span>
      </div>
    </div>
  );
}

/* ---------------- Player card ---------------- */
function PlayerCard({ name, score, maxScore, Avatar, accent, foundCount, total, isLeader, frozen, frozenLeft, roundsWon, totalRounds }) {
  return (
    <div className={"pcard" + (isLeader ? " active" : "") + (frozen ? " frozen" : "")} style={{ "--pc": accent }}>
      <div className="top">
        <div className="avatar"><Avatar /></div>
        <div className="pinfo">
          <div className="name">{name}</div>
          <div className="scorebar">
            <Icons.gem className="gemdot" style={{ color: "var(--accent)" }} />
            <span className="score fred">{score}</span>
          </div>
          <div className="winpips">
            {Array.from({ length: totalRounds }).map((_, i) => (
              <span key={i} className={"winpip" + (i < roundsWon ? " on" : "")} />
            ))}
          </div>
        </div>
      </div>
      <div className="status">{foundCount} / {total} слов</div>
      <div className="turnbar"><div className="turnfill" style={{ width: (maxScore ? (score / maxScore) * 100 : 0) + "%" }} /></div>
      {frozen && (
        <div className="frost"><span className="ftext fred">ЛЁД · {frozenLeft}с</span></div>
      )}
    </div>
  );
}

/* ---------------- Board ---------------- */
function Board({ puzzle, found, reveal, tile, justFound, p2flash, p2dots }) {
  const cells = [];
  for (let r = 0; r < puzzle.rows; r++) {
    for (let c = 0; c < puzzle.cols; c++) {
      const key = r + "-" + c;
      const info = puzzle.cellMap[key];
      if (!info) { cells.push(<div key={key} className="cell empty" style={{ width: tile, height: tile }} />); continue; }
      // A cell shows MY letter once I've collected a word covering it. The
      // opponent races on their own hidden board — their progress shows as a
      // brief green flash, then a small dot marking the cell as solved (no letter).
      let p1own = false;
      for (const wid of info.words) { if (found[wid] === "p1") p1own = true; }
      const revealed = !p1own && reveal[key];
      const flashing = !p1own && p2flash && p2flash[key];
      const p2dot = !p1own && p2dots && p2dots[key];
      let cls = "cell slot";
      if (p1own) cls = "cell filled p1";
      else if (revealed) cls = "cell hint";
      if (p2dot) cls += " p2dot";
      if (flashing) cls += " p2flash";
      const animate = p1own && justFound && justFound.cells && justFound.cells[key];
      cells.push(
        <div key={key} className={cls} style={{ width: tile, height: tile, fontSize: tile * 0.5 }}>
          {p1own && <span className="ltr" style={animate ? { animation: "tilepop .34s cubic-bezier(.2,1.4,.5,1)" } : {}}>{info.letter}</span>}
          {revealed && <span className="ltr">{info.letter}</span>}
          {p1own && <span className="owner" />}
          {p2dot && !revealed && <span className="solvedot" style={{ width: Math.max(8, Math.round(tile * 0.26)), height: Math.max(8, Math.round(tile * 0.26)) }} />}
        </div>
      );
    }
  }
  return <div className="board" style={{ gridTemplateColumns: `repeat(${puzzle.cols}, ${tile}px)` }}>{cells}</div>;
}

/* ---------------- Letter disc ---------------- */
function Disc({ letters, frozen, onSubmit, onSelectChange, size, pebble }) {
  const ref = useRef(null);
  const selRef = useRef([]);
  const [sel, setSel] = useState([]);
  const [pt, setPt] = useState(null);
  const dragging = useRef(false);

  const N = letters.length;
  const R = size / 2 - pebble / 2 - 10;
  const centers = letters.map((_, i) => {
    const ang = (-90 + (i * 360) / N) * Math.PI / 180;
    return { x: size / 2 + R * Math.cos(ang), y: size / 2 + R * Math.sin(ang) };
  });

  const setSelection = (ns) => {
    selRef.current = ns;
    setSel(ns);
    onSelectChange && onSelectChange(ns.map((x) => letters[x]).join(""));
  };
  const localPos = (e) => {
    const rect = ref.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const hitTest = (pos) => {
    for (let i = 0; i < centers.length; i++) {
      if (Math.hypot(pos.x - centers[i].x, pos.y - centers[i].y) < pebble * 0.62) return i;
    }
    return -1;
  };
  const begin = (e) => {
    if (frozen) return;
    dragging.current = true;
    try { ref.current.setPointerCapture(e.pointerId); } catch (_) {}
    const pos = localPos(e); setPt(pos);
    const i = hitTest(pos);
    setSelection(i >= 0 ? [i] : []);
  };
  const move = (e) => {
    if (!dragging.current) return;
    const pos = localPos(e); setPt(pos);
    const i = hitTest(pos); if (i < 0) return;
    const prev = selRef.current;
    if (prev.length && prev[prev.length - 1] === i) return;
    if (prev.length >= 2 && prev[prev.length - 2] === i) { setSelection(prev.slice(0, -1)); return; }
    if (prev.includes(i)) return;
    setSelection([...prev, i]);
  };
  const end = () => {
    if (!dragging.current) return;
    dragging.current = false;
    const word = selRef.current.map((x) => letters[x]).join("");
    setSelection([]); setPt(null);
    if (word.length >= 2) onSubmit && onSubmit(word);
  };

  const linePts = sel.map((i) => centers[i]);
  if (pt && dragging.current) linePts.push(pt);

  return (
    <div
      ref={ref}
      className={"disc" + (frozen ? " frozen" : "")}
      style={{ width: size, height: size }}
      onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
    >
      <svg className="line" width={size} height={size}>
        {linePts.length >= 2 && (
          <polyline points={linePts.map((p) => `${p.x},${p.y}`).join(" ")}
            fill="none" stroke="var(--select-line)" strokeWidth={pebble * 0.22}
            strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
        )}
        {sel.map((i) => <circle key={i} cx={centers[i].x} cy={centers[i].y} r={pebble * 0.12} fill="var(--select-line)" />)}
      </svg>
      {letters.map((ltr, i) => (
        <div key={i} className={"pebble" + (sel.includes(i) ? " sel" : "")}
          style={{ width: pebble, height: pebble, left: centers[i].x - pebble / 2, top: centers[i].y - pebble / 2, fontSize: pebble * 0.46 }}>
          {ltr}
        </div>
      ))}
    </div>
  );
}

/* ---------------- Boosters ---------------- */
const BOOSTER_META = {
  freeze: { name: "Заморозка", desc: "Стоп 10 сек", Icon: Icons.freeze, price: 120 },
  magic:  { name: "Магия",     desc: "Открыть букву", Icon: Icons.magic, price: 80 },
  light:  { name: "Фонарик",   desc: "Подсказка из 3 букв", Icon: Icons.light, price: 60 },
};
function Boosters({ counts, onUse, frozenActive }) {
  return (
    <div className="right">
      {["freeze", "magic", "light"].map((k) => {
        const m = BOOSTER_META[k];
        const n = counts[k];
        const empty = n <= 0;
        const disabled = k === "freeze" && frozenActive;
        return (
          <button key={k} className={"booster " + k + (empty ? " empty" : "") + (disabled ? " cooldown" : "")}
            onClick={() => onUse(k)}>
            <span className="badge">{empty ? "+" : n}</span>
            <div className="ico"><m.Icon /></div>
            <div className="bname">{m.name}</div>
            <div className="bdesc">{empty ? ("Купить · " + m.price) : m.desc}</div>
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- Modals ---------------- */
function Scrim({ children, onClose }) {
  return <div className="scrim" onClick={onClose}>{children}</div>;
}

function BuyBoosterModal({ k, gems, onBuy, onStore, onClose }) {
  const m = BOOSTER_META[k];
  const enough = gems >= m.price;
  return (
    <Scrim onClose={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className={"buyico " + k}><m.Icon /></div>
        <h2 className="fred">{m.name}</h2>
        <p>Бустер закончился · {m.desc}</p>
        <div className="buyprice fred">
          <Icons.gem style={{ width: 26, height: 26, color: "var(--gem)" }} />{m.price}
        </div>
        <div className="buybalance">
          В наличии: <b>{gems}</b>
          <Icons.gem style={{ width: 15, height: 15, color: "var(--gem)", verticalAlign: "-2px", marginLeft: 3 }} />
          {!enough && <span className="lowgem"> · не хватает</span>}
        </div>
        <div className="btnrow">
          <button className="btn" onClick={onClose}>Отмена</button>
          {enough
            ? <button className="btn primary" onClick={onBuy}>Купить за {m.price}</button>
            : <button className="btn primary" onClick={onStore}>В магазин</button>}
        </div>
      </div>
    </Scrim>
  );
}

function ExitModal({ onStay, onLeave }) {
  return (
    <Scrim onClose={onStay}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="fred">Покинуть матч?</h2>
        <p>Вы сдадите турнир и потеряете прогресс.</p>
        <div className="btnrow">
          <button className="btn" onClick={onStay}>Продолжить</button>
          <button className="btn danger" onClick={onLeave}>Выйти</button>
        </div>
      </div>
    </Scrim>
  );
}
function StoreModal({ gems, onClose, onBuy }) {
  const packs = [{ q: 100, p: "Смотреть рекламу" }, { q: 500, p: "149 ₽" }, { q: 1500, p: "379 ₽" }];
  return (
    <Scrim onClose={onClose}>
      <div className="modal store" onClick={(e) => e.stopPropagation()}>
        <h2 className="fred">Самоцветы</h2>
        <p>Тратьте на бустеры и доп. время.</p>
        {packs.map((pk, i) => (
          <div className="item" key={i}>
            <span className="q fred"><Icons.gem style={{ width: 24, height: 24, color: "var(--gem)" }} />{pk.q}</span>
            <button className="buy" onClick={() => onBuy(pk.q)}>{pk.p}</button>
          </div>
        ))}
        <div className="btnrow" style={{ marginTop: 6 }}><button className="btn" onClick={onClose}>Закрыть</button></div>
      </div>
    </Scrim>
  );
}

/* Round summary (between rounds) */
function RoundResultModal({ round, totalRounds, result, p1, p2, rw1, rw2, onNext }) {
  const win = result === "win", draw = result === "draw";
  return (
    <Scrim onClose={() => {}}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="roundtag fred">РАУНД {round} / {totalRounds} · {p1.puzzle}</div>
        <div className="resulticon" style={{ color: win ? "var(--accent)" : draw ? "var(--muted)" : "var(--p2)" }}>
          {win ? <Icons.trophy /> : <Icons.sad />}
        </div>
        <h2 className="fred">{win ? "Раунд за вами!" : draw ? "Ничья в раунде" : "Раунд за соперником"}</h2>
        <div className="scorecompare">
          <div className={"col" + (p1.score >= p2.score ? " win" : "")}>
            <div className="nm">ВЫ</div><div className="sc fred">{p1.score}</div>
          </div>
          <div className={"col" + (p2.score > p1.score ? " win" : "")}>
            <div className="nm">{p2.name.toUpperCase()}</div><div className="sc fred">{p2.score}</div>
          </div>
        </div>
        <div className="seriesline">
          Счёт серии: <b style={{ color: "var(--p1)" }}>{rw1}</b> : <b style={{ color: "var(--p2)" }}>{rw2}</b>
        </div>
        <div className="btnrow"><button className="btn primary" onClick={onNext}>Следующий раунд →</button></div>
      </div>
    </Scrim>
  );
}

/* Tournament finish */
function TournamentResultModal({ result, rw1, rw2, onRestart }) {
  const win = result === "win", draw = result === "draw";
  return (
    <Scrim onClose={() => {}}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="roundtag fred">ТУРНИР ОКОНЧЕН</div>
        <div className="resulticon" style={{ color: win ? "var(--accent)" : draw ? "var(--muted)" : "var(--p2)" }}>
          {win ? <Icons.trophy /> : <Icons.sad />}
        </div>
        <h2 className="fred">{win ? "Чемпион — вы!" : draw ? "Боевая ничья!" : "Победила Луна"}</h2>
        <p>{win ? "Вы выиграли больше раундов. Блестящая игра!" : draw ? "Поровну раундов — равная борьба." : "В этот раз соперник оказался сильнее."}</p>
        <div className="scorecompare">
          <div className={"col" + (rw1 >= rw2 ? " win" : "")}>
            <div className="nm">ВЫ</div><div className="sc fred">{rw1}</div><div className="nm">раундов</div>
          </div>
          <div className={"col" + (rw2 > rw1 ? " win" : "")}>
            <div className="nm">ЛУНА</div><div className="sc fred">{rw2}</div><div className="nm">раундов</div>
          </div>
        </div>
        <div className="btnrow"><button className="btn primary" onClick={onRestart}>Новый турнир</button></div>
      </div>
    </Scrim>
  );
}

Object.assign(window, {
  TopBar, MenuPopover, PlayerCard, Board, Disc, Boosters,
  Scrim, ExitModal, StoreModal, BuyBoosterModal, RoundResultModal, TournamentResultModal, BOOSTER_META,
});
