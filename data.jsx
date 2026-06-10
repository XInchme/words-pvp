// data.jsx — 3-round Russian tournament: puzzles, scoring, helpers

// Each round: a letter disc + an interlocking crossword. All words use each
// disc letter at most once. Coordinates verified so every crossing matches.
const PUZZLES = [
  {
    // Раунд 1 — диск: В Е С Н А
    name: "Весна",
    rows: 8, cols: 5,
    letters: ["В", "Е", "С", "Н", "А"],
    words: [
      { word: "ВЕСНА", dir: "across", r: 3, c: 0 }, // spine
      { word: "ВЕС",   dir: "down",   r: 3, c: 0 }, // shares В
      { word: "СЕВ",   dir: "down",   r: 3, c: 2 }, // shares С
      { word: "ВЕНА",  dir: "down",   r: 0, c: 4 }, // А meets spine А
      { word: "НАВЕС", dir: "down",   r: 3, c: 3 }, // shares Н
    ],
  },
  {
    // Раунд 2 — диск: Г Р О З А
    name: "Гроза",
    rows: 6, cols: 5,
    letters: ["Г", "Р", "О", "З", "А"],
    words: [
      { word: "ГРОЗА", dir: "across", r: 3, c: 0 }, // spine
      { word: "ГАЗ",   dir: "down",   r: 3, c: 0 }, // shares Г
      { word: "РОГ",   dir: "down",   r: 3, c: 1 }, // shares Р
      { word: "ГОРА",  dir: "down",   r: 2, c: 2 }, // О meets spine О
      { word: "РОЗА",  dir: "down",   r: 0, c: 4 }, // А meets spine А
    ],
  },
  {
    // Раунд 3 — диск: К О М Е Т А (6 букв)
    name: "Комета",
    rows: 4, cols: 6,
    letters: ["К", "О", "М", "Е", "Т", "А"],
    words: [
      { word: "КОМЕТА", dir: "across", r: 0, c: 0 }, // spine
      { word: "КОТ",    dir: "down",   r: 0, c: 0 }, // shares К
      { word: "МАК",    dir: "down",   r: 0, c: 2 }, // shares М
      { word: "ТЕМА",   dir: "down",   r: 0, c: 4 }, // shares Т
      { word: "АТОМ",   dir: "down",   r: 0, c: 5 }, // shares А
    ],
  },
  {
    // Раунд 4 — диск: К Р О Н А
    name: "Крона",
    rows: 7, cols: 5,
    letters: ["К", "Р", "О", "Н", "А"],
    words: [
      { word: "КРОНА", dir: "across", r: 3, c: 0 }, // spine
      { word: "КОН",   dir: "down",   r: 3, c: 0 }, // shares К
      { word: "РАК",   dir: "down",   r: 3, c: 1 }, // shares Р
      { word: "НОРА",  dir: "down",   r: 3, c: 3 }, // shares Н
      { word: "КОРА",  dir: "down",   r: 0, c: 4 }, // А meets spine А
    ],
  },
  {
    // Раунд 5 — диск: Г Р А Н И Т (6 букв)
    name: "Гранит",
    rows: 5, cols: 6,
    letters: ["Г", "Р", "А", "Н", "И", "Т"],
    words: [
      { word: "ГРАНИТ", dir: "across", r: 0, c: 0 }, // spine
      { word: "ГРАНТ",  dir: "down",   r: 0, c: 0 }, // shares Г
      { word: "РАНГ",   dir: "down",   r: 0, c: 1 }, // shares Р
      { word: "ИГРА",   dir: "down",   r: 0, c: 4 }, // shares И
      { word: "ТИГР",   dir: "down",   r: 0, c: 5 }, // shares Т
    ],
  },
];

function buildPuzzle(def) {
  const words = def.words.map((w, i) => {
    const cells = [];
    for (let k = 0; k < w.word.length; k++) {
      const r = w.dir === "down" ? w.r + k : w.r;
      const c = w.dir === "across" ? w.c + k : w.c;
      cells.push({ r, c, letter: w.word[k] });
    }
    return { id: i, word: w.word, dir: w.dir, cells };
  });
  const cellMap = {};
  words.forEach((w) => {
    w.cells.forEach((cell) => {
      const key = cell.r + "-" + cell.c;
      if (!cellMap[key]) cellMap[key] = { r: cell.r, c: cell.c, letter: cell.letter, words: [] };
      cellMap[key].words.push(w.id);
    });
  });
  return { ...def, words, cellMap };
}

function wordScore(word) {
  return word.length * 100;
}

function shuffleArr(a) {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.length > 1 && arr.join("") === a.join("")) return shuffleArr(a);
  return arr;
}

function fmtTime(s) {
  const m = Math.floor(s / 60);
  const ss = s % 60;
  return m + ":" + String(ss).padStart(2, "0");
}

window.PUZZLES = PUZZLES;
window.TOTAL_ROUNDS = PUZZLES.length;
window.buildPuzzle = buildPuzzle;
window.wordScore = wordScore;
window.shuffleArr = shuffleArr;
window.fmtTime = fmtTime;
