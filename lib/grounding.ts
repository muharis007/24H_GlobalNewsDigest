/**
 * Checks that AI text is supported by its source. It catches invented numbers, names and
 * quotes. It cannot catch every error, such as true details combined in a misleading way.
 */

const NUMBER_WORDS: Record<string, string> = {
  one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10",
  eleven: "11", twelve: "12", dozen: "12", twenty: "20", thirty: "30", forty: "40", fifty: "50", hundred: "100",
};

// Capitalised words that carry no factual claim of their own
const IGNORED = new Set(["i", "the", "a", "an", "mr", "mrs", "ms", "dr"]);

// Words that often open a sentence just before a real name, as in "Meanwhile Israel..."
const OPENERS = new Set(
  "additionally after also although amid and as at before both but by during for former from furthermore however in meanwhile moreover on other separately several since some two three while with".split(" ")
);

const normalize = (text: string) =>
  text.normalize("NFKD").replace(/\p{M}/gu, "").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/(\d),(?=\d{3})/g, "$1");

function numbersIn(text: string): string[] {
  const digits = text.match(/\d+(?:\.\d+)?/g) ?? [];
  const words = (text.toLowerCase().match(/[a-z]+/g) ?? []).filter((w) => w in NUMBER_WORDS).map((w) => NUMBER_WORDS[w]);
  return [...digits, ...words];
}

/** Names in the text. A sentence's first word is skipped, as its capital means nothing. */
function namesIn(text: string): string[] {
  const names: string[] = [];
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    const words = sentence.match(/[\p{L}\p{N}][\p{L}\p{N}'-]*/gu) ?? [];
    words.forEach((word, i) => {
      const isName = /^\p{Lu}/u.test(word);
      const startsName =
        i === 0 && /^\p{Lu}/u.test(words[1] ?? "") && !sentence.startsWith(`${word},`) && !OPENERS.has(word.toLowerCase());
      if (isName && (i > 0 || startsName) && !IGNORED.has(word.toLowerCase())) names.push(word);
    });
  }
  return names;
}

/** Problems found in the text; empty when every checked detail appears in the source. */
export function findUnsupported(text: string, source: string, knownTerms: string[] = []): string[] {
  const output = normalize(text);
  const reference = normalize(source);
  const problems: string[] = [];

  const sourceNumbers = new Set(numbersIn(reference));
  for (const n of numbersIn(output)) {
    // "one" is often a pronoun
    if (n !== "1" && !sourceNumbers.has(n)) problems.push(`number ${n}`);
  }

  const sourceWords = new Set(
    (`${reference} ${normalize(knownTerms.join(" "))}`.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
  );
  // Allow word endings to differ, as in "Israel" and "Israeli"
  const stems = new Set(Array.from(sourceWords).filter((w) => w.length >= 5).map((w) => w.slice(0, 5)));
  for (const name of namesIn(output)) {
    for (const part of name.toLowerCase().replace(/'s$/, "").split(/['-]/)) {
      if (part.length < 2 || /^\d/.test(part)) continue;
      if (!sourceWords.has(part) && !(part.length >= 5 && stems.has(part.slice(0, 5)))) problems.push(`name ${name}`);
    }
  }

  for (const [, quote] of Array.from(output.matchAll(/"([^"]{4,})"/g))) {
    if (!reference.toLowerCase().includes(quote.toLowerCase().replace(/[.,]$/, ""))) problems.push(`quote "${quote}"`);
  }

  return problems;
}

const COMMON_WORDS = new Set(
  "about after also amid been before being between could during from have having into more most over said says some such than that their them then there these they this those through under were what when where which while will with would".split(" ")
);

const contentWords = (text: string) =>
  (normalize(text).toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => w.length >= 4 && !COMMON_WORDS.has(w));

/**
 * Removes follow-up sentences that mostly use words the source does not, such as "The
 * situation is expected to worsen". Models add these as filler, and they are often guesses.
 */
export function dropPadding(text: string, source: string): string {
  const stems = new Set(contentWords(source).map((w) => w.slice(0, 5)));
  return text
    .split(/(?<=[.!?]["']?)\s+(?=["'\p{Lu}])/u)
    .filter((sentence, i) => {
      const words = contentWords(sentence);
      return i === 0 || words.filter((w) => stems.has(w.slice(0, 5))).length > words.length / 2;
    })
    .join(" ");
}
