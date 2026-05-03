import { useEffect, useState } from "react";

type SentenceItem = {
  id: number;
  text: string;
  translation: string;
  showTranslation: boolean;
};

type WordInfo = {
  word: string;
  meaning: string;
  korean: string;
};

export default function App() {
  const [input, setInput] = useState("");
  const [sentences, setSentences] = useState<SentenceItem[]>([]);
  const [selectedWord, setSelectedWord] = useState<WordInfo | null>(null);

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    window.speechSynthesis.speak(u);
  };

  const translate = async (text: string) => {
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${text}&langpair=en|ko`
    );
    const data = await res.json();
    return data.responseData.translatedText;
  };

  const add = async () => {
    const arr = input.split(/[.!?]/).filter(Boolean);

    const result: SentenceItem[] = [];
    for (const t of arr) {
      const tr = await translate(t);
      result.push({
        id: Date.now() + Math.random(),
        text: t.trim(),
        translation: tr,
        showTranslation: false,
      });
    }

    setSentences([...sentences, ...result]);
    setInput("");
  };

  const clean = (w: string) => w.replace(/[^a-zA-Z]/g, "").toLowerCase();

  const openWord = async (w: string) => {
    const word = clean(w);
    if (!word) return;

    speak(word);

    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`
    );
    const data = await res.json();

    const meaning =
      data?.[0]?.meanings?.[0]?.definitions?.[0]?.definition || "";

    const tr = await translate(word);

    setSelectedWord({ word, meaning, korean: tr });
  };

  const render = (text: string) =>
    text.split(" ").map((w, i) => (
      <span
        key={i}
        onClick={() => openWord(w)}
        style={{ cursor: "pointer", marginRight: 4 }}
      >
        {w}
      </span>
    ));

  return (
    <div style={{ padding: 30 }}>
      <h1>Chanel Sentence Notebook</h1>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        style={{ width: "100%", height: 100 }}
      />

      <button onClick={add}>문장 나누기</button>

      {sentences.map((s) => (
        <div key={s.id} style={{ marginTop: 20 }}>
          {/* 문장 */}
          <div>{render(s.text)}</div>

          {/* 🔥 핵심: 문장 발음 버튼 */}
          <button onClick={() => speak(s.text)}>
            🔊 문장 듣기
          </button>

          <button
            onClick={() =>
              setSentences(
                sentences.map((x) =>
                  x.id === s.id
                    ? { ...x, showTranslation: !x.showTranslation }
                    : x
                )
              )
            }
          >
            해석
          </button>

          {s.showTranslation && <p>{s.translation}</p>}
        </div>
      ))}

      {selectedWord && (
        <div
          style={{
            position: "fixed",
            bottom: 20,
            left: "50%",
            transform: "translateX(-50%)",
            background: "#fff",
            padding: 20,
          }}
        >
          <h2>{selectedWord.word}</h2>
          <p>{selectedWord.korean}</p>
          <p>{selectedWord.meaning}</p>

          <button onClick={() => speak(selectedWord.word)}>
            발음
          </button>

          <button onClick={() => setSelectedWord(null)}>
            닫기
          </button>
        </div>
      )}
    </div>
  );
}