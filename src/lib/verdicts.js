export const VERDICTS = [
  { key: "one", title: "Вердикт 1", table: "bookone" },
  { key: "two", title: "Вердикт 2", table: "booktwo" },
  { key: "three", title: "Вердикт 3", table: "bookthree" },
  { key: "four", title: "Вердикт 4", table: "bookfour" },
  { key: "five", title: "Вердикт 5", table: "bookfive" },
  { key: "six", title: "Вердикт 6", table: "booksix" },
  { key: "seven", title: "Вердикт 7", table: "bookseven" },
  { key: "eight", title: "Вердикт 8", table: "bookeight" },
  { key: "nine", title: "Вердикт 9", table: "booknine" },
  { key: "ten", title: "Вердикт 10", table: "bookten" },
];

export const VERDICT_KEYS = VERDICTS.map((v) => v.key);

export const getVerdictByKey = (key) => VERDICTS.find((v) => v.key === key);
