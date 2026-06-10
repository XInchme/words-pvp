// game.jsx — 3-round Russian tournament: state, bot AI, boosters, timer, tweaks
const { useState, useEffect, useRef, useCallback, useMemo } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "frost",
  "oppSpeed": "normal",
  "boosters": "default",
  "reduceMotion": false
}/*EDITMODE-END*/;

const SPEED_MS = { chill: 26000, normal: 18000, sweaty: 12000 };
const BOOSTER_SETS = {
  few:     { freeze: 1, magic: 1, light: 1 },
  default: { freeze: 3, magic: 2, light: 1 },
  loaded:  { freeze: 5, magic: 5, light: 3 },
};

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  const [round, setRound] = useState(0);                 // 0-indexed
  const puzzle = useMemo(() => buildPuzzle(PUZZLES[round]), [round]);
  const total = puzzle.words.length;
  const maxScore = puzzle.words.reduce((a, w) => a + wordScore(w.word), 0);

  const [discLetters, setDiscLetters] = useState(PUZZLES[0].letters);
  const [found, setFound] = useState({});          // PLAYER's words only: { wid: 'p1' }
  const [foundP2N, setFoundP2N] = useState(0);     // opponent's collected-word count (independent)
  const [reveal, setReveal] = useState({});
  const [p1, setP1] = useState(0);
  const [p2, setP2] = useState(0);
  const [rw1, setRw1] = useState(0);                     // rounds won
  const [rw2, setRw2] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);   // elapsed seconds (count-up)
  const [counts, setCounts] = useState(BOOSTER_SETS.default);
  const [gems, setGems] = useState(450);
  const [frozenLeft, setFrozenLeft] = useState(0);
  const [state, setState] = useState("playing");          // playing | roundover | tournament
  const [roundResult, setRoundResult] = useState(null);
  const [tourResult, setTourResult] = useState(null);

  const [liveWord, setLiveWord] = useState("");
  const [fb, setFb] = useState(null);
  const [justFound, setJustFound] = useState(null);
  const [p2flash, setP2flash] = useState({});
  const [p2dots, setP2dots] = useState({});   // persistent indicator dots on opponent-completed cells
  const [fpops, setFpops] = useState([]);
  const [freezeFlash, setFreezeFlash] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const [buyK, setBuyK] = useState(null);   // booster being purchased
  const [settings, setSettings] = useState({ sound: true, music: true });
  const [toast, setToast] = useState(null);

  const [dim, setDim] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const on = () => setDim({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  const tile = Math.max(34, Math.min(62, Math.floor((dim.h - 340) / puzzle.rows), Math.floor((dim.w - 470) / puzzle.cols)));
  const discSize = Math.max(168, Math.min(248, tile * 4));
  const pebble = discSize * 0.255;

  const R = {
    found: useRef({}), foundP2: useRef({}), p1: useRef(0), p2: useRef(0), rw1: useRef(0), rw2: useRef(0),
    round: useRef(0), state: useRef(state), frozenUntil: useRef(0), tweaks: useRef(t),
  };
  R.state.current = state; R.tweaks.current = t; R.round.current = round;

  const previewRef = useRef(null);
  const p2CardRef = useRef(null);

  useEffect(() => { document.documentElement.dataset.theme = t.theme; }, [t.theme]);
  useEffect(() => { if (R.state.current === "playing") setCounts(BOOSTER_SETS[t.boosters] || BOOSTER_SETS.default); }, [t.boosters]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(showToast._t); showToast._t = setTimeout(() => setToast(null), 1900);
  }, []);

  const popScore = useCallback((ref, pts, color) => {
    if (R.tweaks.current.reduceMotion) return;
    const el = ref && ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const id = Math.random();
    setFpops((f) => [...f, { id, x: r.left + r.width / 2, y: r.top + 8, text: "+" + pts, color }]);
    setTimeout(() => setFpops((f) => f.filter((p) => p.id !== id)), 1100);
  }, []);

  // ---- round end ----
  // Each player races on their OWN board: a round is won only by the player who
  // collects ALL the words first. The opponent taking a word never blocks you.
  const finish = useCallback((winner) => {
    const res = winner === "p1" ? "win" : "lose";
    let nrw1 = R.rw1.current, nrw2 = R.rw2.current;
    if (res === "win") nrw1++; else nrw2++;
    R.rw1.current = nrw1; R.rw2.current = nrw2;
    setRw1(nrw1); setRw2(nrw2);
    setRoundResult(res);
    if (res === "win") setGems((g) => g + 30);
    const clinch = Math.floor(TOTAL_ROUNDS / 2) + 1;          // majority (3 of 5)
    const isLast = R.round.current >= TOTAL_ROUNDS - 1;
    if (nrw1 >= clinch || nrw2 >= clinch || isLast) {
      const tres = nrw1 > nrw2 ? "win" : nrw1 < nrw2 ? "lose" : "draw";
      setTourResult(tres);
      if (tres === "win") setGems((g) => g + 100);
      setState("tournament");
    } else {
      setState("roundover");
    }
  }, []);

  const claim = useCallback((wid, owner) => {
    const w = puzzle.words[wid];
    const pts = wordScore(w.word);
    const cellKeys = w.cells.map((c) => c.r + "-" + c.c);
    if (owner === "p1") {
      if (R.found.current[wid]) return;
      const next = { ...R.found.current, [wid]: "p1" };
      R.found.current = next; setFound(next);
      const cells = {}; cellKeys.forEach((k) => { cells[k] = true; });
      setJustFound({ cells }); setTimeout(() => setJustFound(null), 420);
      R.p1.current += pts; setP1(R.p1.current); popScore(previewRef, pts, "var(--p1)");
      if (Object.keys(next).length >= total) setTimeout(() => finish("p1"), 550);
    } else {
      if (R.foundP2.current[wid]) return;
      const next = { ...R.foundP2.current, [wid]: true };
      R.foundP2.current = next; setFoundP2N(Object.keys(next).length);
      // opponent words stay hidden: cells briefly flash green, then keep a small dot
      setP2flash((prev) => { const n = { ...prev }; cellKeys.forEach((k) => { n[k] = true; }); return n; });
      setTimeout(() => setP2flash((prev) => { const n = { ...prev }; cellKeys.forEach((k) => { delete n[k]; }); return n; }), 1000);
      setP2dots((prev) => { const n = { ...prev }; cellKeys.forEach((k) => { n[k] = true; }); return n; });
      R.p2.current += pts; setP2(R.p2.current); popScore(p2CardRef, pts, "var(--p2)");
      if (Object.keys(next).length >= total) setTimeout(() => finish("p2"), 550);
    }
  }, [puzzle, total, finish, popScore]);

  const onSubmit = useCallback((word) => {
    const up = word.toUpperCase();
    const w = puzzle.words.find((w) => w.word === up);
    if (!w) { setFb({ type: "bad", word: up }); }
    else if (R.found.current[w.id]) { setFb({ type: "dup", word: up }); }
    else { setFb({ type: "good", word: up }); claim(w.id, "p1"); }
    setLiveWord("");
    clearTimeout(onSubmit._t); onSubmit._t = setTimeout(() => setFb(null), 650);
  }, [puzzle, claim]);

  // ---- bot ----
  useEffect(() => {
    let timer;
    const schedule = () => {
      const base = SPEED_MS[R.tweaks.current.oppSpeed] || SPEED_MS.normal;
      timer = setTimeout(tick, base * (0.6 + Math.random() * 0.7));
    };
    const tick = () => {
      if (R.state.current !== "playing") return;
      if (Date.now() < R.frozenUntil.current) { schedule(); return; }
      const unfound = puzzle.words.filter((w) => !R.foundP2.current[w.id]);
      if (!unfound.length) return;
      claim(unfound[Math.floor(Math.random() * unfound.length)].id, "p2");
      schedule();
    };
    timer = setTimeout(tick, 8000 + Math.random() * 5000);
    return () => clearTimeout(timer);
  }, [state, puzzle, claim]);

  // ---- timer + frozen countdown ----
  useEffect(() => {
    if (state !== "playing") return;
    const iv = setInterval(() => {
      setFrozenLeft(Math.max(0, Math.ceil((R.frozenUntil.current - Date.now()) / 1000)));
      // count UP — the round is decided only when all words are collected,
      // never by the clock running out.
      setTimeLeft((s) => s + 1);
    }, 1000);
    return () => clearInterval(iv);
  }, [state, finish]);

  // ---- boosters ----
  const useBooster = useCallback((k) => {
    if (state !== "playing") return;
    if (counts[k] <= 0) {
      // out of stock — buy more, or send to the gem store if too poor
      if (gems >= BOOSTER_META[k].price) { setBuyK(k); setModal("buybooster"); }
      else { setModal("store"); showToast("Не хватает самоцветов на «" + BOOSTER_META[k].name + "»"); }
      return;
    }
    const unfound = puzzle.words.filter((w) => !R.found.current[w.id]);
    if (k === "freeze") {
      if (Date.now() < R.frozenUntil.current) { showToast("Соперник уже заморожен!"); return; }
      R.frozenUntil.current = Date.now() + 10000;
      setFrozenLeft(10);
      setFreezeFlash(true); setTimeout(() => setFreezeFlash(false), 1000);
      showToast("Соперник заморожен на 10 секунд!");
    } else if (k === "magic") {
      if (!unfound.length) { showToast("Все слова найдены!"); return; }
      const isCovered = (c) => c.words ? c.words.some((id) => R.found.current[id]) : false;
      const cellInfo = (c) => puzzle.cellMap[c.r + "-" + c.c];
      const hiddenOf = (w) => w.cells.filter((c) => !isCovered(cellInfo(c)) && !reveal[c.r + "-" + c.c]);
      const candWords = unfound.filter((w) => hiddenOf(w).length);
      if (!candWords.length) { showToast("Нечего открывать!"); return; }
      const w = candWords[Math.floor(Math.random() * candWords.length)];
      const hidden = hiddenOf(w);
      const c = hidden[Math.floor(Math.random() * hidden.length)];
      setReveal((rv) => ({ ...rv, [c.r + "-" + c.c]: true }));
      showToast("Открыта буква!");
    } else if (k === "light") {
      if (!unfound.length) { showToast("Все слова найдены!"); return; }
      const w = unfound[Math.floor(Math.random() * unfound.length)];
      setReveal((rv) => { const n = { ...rv }; w.cells.slice(0, 3).forEach((c) => { n[c.r + "-" + c.c] = true; }); return n; });
      showToast("Подсветка первых 3 букв!");
    }
    setCounts((c) => ({ ...c, [k]: c[k] - 1 }));
  }, [state, counts, puzzle, reveal, showToast, gems]);

  // buy a single booster with gems (called from the buy modal)
  const buyBooster = useCallback((k) => {
    const price = BOOSTER_META[k].price;
    if (gems < price) { setModal("store"); return; }
    setGems((g) => g - price);
    setCounts((c) => ({ ...c, [k]: c[k] + 1 }));
    setModal(null); setBuyK(null);
    showToast("«" + BOOSTER_META[k].name + "» куплен — нажмите, чтобы применить");
  }, [gems, showToast]);

  const [spin, setSpin] = useState(false);
  const onShuffle = useCallback(() => {
    setDiscLetters((d) => shuffleArr(d));
    setSpin(true); setTimeout(() => setSpin(false), 500);
  }, []);

  // ---- round / tournament flow ----
  const startRound = useCallback((idx) => {
    const def = PUZZLES[idx];
    R.found.current = {}; R.foundP2.current = {}; R.p1.current = 0; R.p2.current = 0;
    setFound({}); setFoundP2N(0); setReveal({}); setP1(0); setP2(0);
    setP2flash({}); setP2dots({}); setJustFound(null);
    setDiscLetters(shuffleArr(def.letters));
    setCounts(BOOSTER_SETS[R.tweaks.current.boosters] || BOOSTER_SETS.default);
    setTimeLeft(0);
    R.frozenUntil.current = 0; setFrozenLeft(0);
    setRoundResult(null); setFb(null); setLiveWord("");
    setState("playing");
  }, []);

  const nextRound = useCallback(() => {
    const ni = R.round.current + 1;
    R.round.current = ni; setRound(ni);
    startRound(ni);
  }, [startRound]);

  const restartTournament = useCallback(() => {
    R.rw1.current = 0; R.rw2.current = 0; setRw1(0); setRw2(0);
    R.round.current = 0; setRound(0);
    setTourResult(null);
    startRound(0);
  }, [startRound]);

  const forfeit = useCallback(() => {
    setModal(null);
    showToast("Вы сдали турнир");
    setTourResult("lose");
    setState("tournament");
  }, [showToast]);

  const buyGems = useCallback((q) => { setGems((g) => g + q); setModal(null); showToast("+" + q + " самоцветов!"); }, [showToast]);

  const foundCount = (owner) => owner === "p1" ? Object.keys(found).length : foundP2N;
  const leader = p1 === p2 ? null : p1 > p2 ? "p1" : "p2";
  const frozenActive = frozenLeft > 0;
  const warn = false;   // no deadline — the clock is an elapsed-time display

  return (
    <div className="stage" onClick={() => menuOpen && setMenuOpen(false)}>
      <TopBar gems={gems} onBuy={() => setModal("store")} menuOpen={menuOpen}
        round={round + 1} totalRounds={TOTAL_ROUNDS}
        onMenu={(e) => { e.stopPropagation(); setMenuOpen((o) => !o); }}
        onExit={() => setModal("exit")} />
      {menuOpen && <MenuPopover settings={settings}
        onToggle={(k) => setSettings((s) => ({ ...s, [k]: !s[k] }))}
        onSupport={() => { setMenuOpen(false); showToast("Поддержка — мы на связи!"); }} />}

      <div className="main">
        <div className="left">
          <PlayerCard name="Вы" score={p1} maxScore={maxScore} Avatar={AvatarFox} accent="var(--p1)"
            foundCount={foundCount("p1")} total={total} isLeader={leader === "p1"}
            roundsWon={rw1} totalRounds={TOTAL_ROUNDS} />
          <div className="vs fred">— ПРОТИВ —</div>
          <div ref={p2CardRef}>
            <PlayerCard name="Луна" score={p2} maxScore={maxScore} Avatar={AvatarOwl} accent="var(--p2)"
              foundCount={foundCount("p2")} total={total} isLeader={leader === "p2"}
              frozen={frozenActive} frozenLeft={frozenLeft}
              roundsWon={rw2} totalRounds={TOTAL_ROUNDS} />
          </div>
          <div className={"timerpill" + (warn ? " warn" : "")}>
            <Icons.clock /><span className="t fred">{fmtTime(timeLeft)}</span>
          </div>
        </div>

        <div className="center">
          <div className="boardwrap">
            <Board puzzle={puzzle} found={found} reveal={reveal} tile={tile} justFound={justFound} p2flash={p2flash} p2dots={p2dots} />
          </div>
          <div className="preview">
            {(liveWord || fb) && (
              <div ref={previewRef} className={"bubble fred" + (fb ? " " + fb.type : "")}>{fb ? fb.word : liveWord}</div>
            )}
          </div>
          <div className="discrow">
            <div></div>
            <Disc letters={discLetters} frozen={false} size={discSize} pebble={pebble}
              onSelectChange={setLiveWord} onSubmit={onSubmit} />
            <button className={"shuffle" + (spin ? " spin" : "")} onClick={onShuffle}>
              <Icons.shuffle /> Перемешать
            </button>
          </div>
        </div>

        <Boosters counts={counts} onUse={useBooster} frozenActive={frozenActive} />
      </div>

      {freezeFlash && <div className="freeze-flash" />}
      {fpops.map((p) => (
        <div key={p.id} className="fpop fred" style={{ left: p.x, top: p.y, color: p.color, transform: "translateX(-50%)" }}>{p.text}</div>
      ))}
      {toast && <div className="toast">{toast}</div>}

      {modal === "exit" && <ExitModal onStay={() => setModal(null)} onLeave={forfeit} />}
      {modal === "store" && <StoreModal gems={gems} onClose={() => setModal(null)} onBuy={buyGems} />}
      {modal === "buybooster" && buyK && (
        <BuyBoosterModal k={buyK} gems={gems}
          onBuy={() => buyBooster(buyK)}
          onStore={() => setModal("store")}
          onClose={() => { setModal(null); setBuyK(null); }} />
      )}
      {state === "roundover" && (
        <RoundResultModal round={round + 1} totalRounds={TOTAL_ROUNDS} result={roundResult}
          p1={{ score: p1, puzzle: puzzle.name }} p2={{ score: p2, name: "Луна" }}
          rw1={rw1} rw2={rw2} onNext={nextRound} />
      )}
      {state === "tournament" && (
        <TournamentResultModal result={tourResult} rw1={rw1} rw2={rw2} onRestart={restartTournament} />
      )}

      <TweaksPanel>
        <TweakSection label="Оформление" />
        <TweakSelect label="Цветовая тема" value={t.theme}
          options={["frost", "twilight", "berry", "ocean", "sunset"]}
          onChange={(v) => setTweak("theme", v)} />
        <TweakToggle label="Меньше анимации" value={t.reduceMotion} onChange={(v) => setTweak("reduceMotion", v)} />
        <TweakSection label="Матч" />
        <TweakRadio label="Соперник" value={t.oppSpeed} options={["chill", "normal", "sweaty"]}
          onChange={(v) => setTweak("oppSpeed", v)} />
        <TweakRadio label="Бустеры" value={t.boosters} options={["few", "default", "loaded"]}
          onChange={(v) => setTweak("boosters", v)} />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
