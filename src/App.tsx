import { useEffect, useMemo, useState } from "react";
import type { CSSProperties, MouseEvent } from "react";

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

type ThemeName = "pink" | "mint" | "night" | "beige" | "clean";

const themes: Record<ThemeName, any> = {
  pink: {
    label: "Pink",
    emoji: "🌸",
    bg: "radial-gradient(circle at top left, #ffe3ec 0, transparent 32%), radial-gradient(circle at top right, #e6ddff 0, transparent 28%), linear-gradient(135deg, #fff7ef 0%, #f8efff 46%, #ffeef4 100%)",
    main: "rgba(183,110,121,0.88)",
    text: "#111",
    sub: "#5f4b52",
    card: "rgba(255,255,255,0.42)",
  },
  mint: {
    label: "Mint",
    emoji: "🌿",
    bg: "linear-gradient(135deg, #f7fffb 0%, #edfdf7 48%, #f2fbff 100%)",
    main: "rgba(75,155,132,0.88)",
    text: "#10231e",
    sub: "#42645c",
    card: "rgba(255,255,255,0.44)",
  },
  night: {
    label: "Night",
    emoji: "🌙",
    bg: "linear-gradient(135deg, #151824 0%, #202437 48%, #1a1d2a 100%)",
    main: "rgba(116,96,170,0.9)",
    text: "#f7f4ff",
    sub: "#d6d0ee",
    card: "rgba(255,255,255,0.16)",
  },
  beige: {
    label: "Beige",
    emoji: "🍎",
    bg: "linear-gradient(135deg, #fff8ef 0%, #fff1df 50%, #f9ead6 100%)",
    main: "rgba(175,119,72,0.88)",
    text: "#24190f",
    sub: "#735b45",
    card: "rgba(255,255,255,0.44)",
  },
  clean: {
    label: "Clean",
    emoji: "☁️",
    bg: "linear-gradient(135deg, #f8fafc 0%, #eef2f7 50%, #f7f7fb 100%)",
    main: "rgba(80,96,120,0.88)",
    text: "#111827",
    sub: "#596273",
    card: "rgba(255,255,255,0.55)",
  },
};

export default function App() {
  const [input, setInput] = useState("");
  const [sentences, setSentences] = useState<SentenceItem[]>([]);
  const [selectedWord, setSelectedWord] = useState<WordInfo | null>(null);
  const [wordCache, setWordCache] = useState<Record<string, WordInfo>>({});
  const [savedWords, setSavedWords] = useState<WordInfo[]>([]);
  const [showWordPage, setShowWordPage] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [themeName, setThemeName] = useState<ThemeName>("pink");

  const theme = themes[themeName];

  useEffect(() => {
    const s = localStorage.getItem("sentenceData");
    const w = localStorage.getItem("wordCache");
    const sw = localStorage.getItem("savedWords");
    const t = localStorage.getItem("themeName") as ThemeName | null;

    if (s) setSentences(JSON.parse(s));
    if (w) setWordCache(JSON.parse(w));
    if (sw) setSavedWords(JSON.parse(sw));
    if (t && themes[t]) setThemeName(t);
  }, []);

  useEffect(() => {
    localStorage.setItem("sentenceData", JSON.stringify(sentences));
  }, [sentences]);

  useEffect(() => {
    localStorage.setItem("wordCache", JSON.stringify(wordCache));
  }, [wordCache]);

  useEffect(() => {
    localStorage.setItem("savedWords", JSON.stringify(savedWords));
  }, [savedWords]);

  useEffect(() => {
    localStorage.setItem("themeName", themeName);
  }, [themeName]);

  const glassCard: CSSProperties = useMemo(
    () => ({
      background: theme.card,
      backdropFilter: "blur(18px)",
      WebkitBackdropFilter: "blur(18px)",
      border: "1px solid rgba(255,255,255,0.62)",
      boxShadow: "0 14px 38px rgba(80,60,90,0.16)",
    }),
    [theme.card]
  );

  const glassButton: CSSProperties = {
    padding: "10px 16px",
    borderRadius: "16px",
    border: "1px solid rgba(255,255,255,0.7)",
    background: "rgba(255,255,255,0.38)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    color: theme.text,
    fontWeight: "bold",
    cursor: "pointer",
    boxShadow: "0 7px 18px rgba(80,60,90,0.12)",
    transition: "transform 0.12s ease, background 0.2s ease",
    margin: "4px",
  };

  const mainButton: CSSProperties = {
    ...glassButton,
    background: theme.main,
    color: "white",
  };

  const darkButton: CSSProperties = {
    ...glassButton,
    background: "rgba(60,60,60,0.82)",
    color: "white",
  };

  const press = (e: MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.transform = "scale(0.96)";
  };

  const release = (e: MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.transform = "scale(1)";
  };

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  };

  const translateText = async (text: string) => {
    try {
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
          text
        )}&langpair=en|ko`
      );
      const data = await res.json();
      return data.responseData?.translatedText || "해석 실패";
    } catch {
      return "해석 실패";
    }
  };

  const addSentences = async () => {
    if (!input.trim()) return;

    const list =
      input
        .match(/[^.!?]+[.!?]+|[^.!?]+$/g)
        ?.map((s) => s.trim())
        .filter(Boolean) || [];

    const newItems: SentenceItem[] = [];

    for (const text of list) {
      const translation = await translateText(text);
      newItems.push({
        id: Date.now() + Math.random(),
        text,
        translation,
        showTranslation: false,
      });
    }

    setSentences((prev) => [...newItems, ...prev]);
    setInput("");
  };

  const deleteSentence = (id: number) => {
    setSentences((prev) => prev.filter((s) => s.id !== id));
  };

  const toggleTranslation = (id: number) => {
    setSentences((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, showTranslation: !s.showTranslation } : s
      )
    );
  };

  const updateTranslation = (id: number, value: string) => {
    setSentences((prev) =>
      prev.map((s) => (s.id === id ? { ...s, translation: value } : s))
    );
  };

  const cleanWord = (word: string) =>
    word.replace(/[^a-zA-Z'-]/g, "").toLowerCase();

  const openWord = async (word: string) => {
    const cleaned = cleanWord(word);
    if (!cleaned) return;

    speak(cleaned);
    setSaveMessage("");

    if (wordCache[cleaned]) {
      setSelectedWord(wordCache[cleaned]);
      return;
    }

    setSelectedWord({
      word: cleaned,
      meaning: "불러오는 중...",
      korean: "",
    });

    try {
      const res = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${cleaned}`
      );
      const data = await res.json();

      const meaning =
        data?.[0]?.meanings?.[0]?.definitions?.[0]?.definition || "뜻 없음";

      const korean = await translateText(cleaned);
      const result = { word: cleaned, meaning, korean };

      setWordCache((prev) => ({ ...prev, [cleaned]: result }));
      setSelectedWord(result);
    } catch {
      setSelectedWord({
        word: cleaned,
        meaning: "뜻을 불러오지 못했습니다.",
        korean: "",
      });
    }
  };

  const isSaved = selectedWord
    ? savedWords.some((w) => w.word === selectedWord.word)
    : false;

  const saveWord = () => {
    if (!selectedWord) return;

    if (isSaved) {
      setSaveMessage("이미 저장된 단어예요 ✔");
      return;
    }

    setSavedWords((prev) => [selectedWord, ...prev]);
    setSaveMessage("단어장에 저장했어요 ✨");
    setTimeout(() => setSaveMessage(""), 1600);
  };

  const updateKorean = (word: string, value: string) => {
    const updatedWord: WordInfo = {
      word,
      meaning: selectedWord?.meaning || wordCache[word]?.meaning || "",
      korean: value,
    };

    setWordCache((prev) => ({
      ...prev,
      [word]: updatedWord,
    }));

    setSelectedWord(updatedWord);

    setSavedWords((prev) =>
      prev.map((w) => (w.word === word ? { ...w, korean: value } : w))
    );
  };

  const searchGoogle = (word: string) => {
    window.open(
      `https://www.google.com/search?q=${encodeURIComponent(
        word + " 뜻 영어"
      )}`,
      "_blank"
    );
  };

  const renderText = (text: string, size = "22px") =>
    text.split(/(\s+)/).map((part, i) => {
      const w = cleanWord(part);
      if (!w) return <span key={i}>{part}</span>;

      return (
        <span
          key={i}
          onClick={(e) => {
            e.stopPropagation();
            openWord(w);
          }}
          style={{
            cursor: "pointer",
            borderBottom: `2px dotted ${theme.main}`,
            fontSize: size,
            color: theme.text,
          }}
        >
          {part}
        </span>
      );
    });

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "24px",
        fontFamily: "Arial, sans-serif",
        color: theme.text,
        background: theme.bg,
      }}
    >
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <header style={{ textAlign: "center", marginBottom: "28px" }}>
          <h1 style={{ fontSize: "34px", marginBottom: "8px", color: theme.text }}>
            Chanel Sentence Notebook
          </h1>
          <p style={{ color: theme.sub, margin: 0 }}>
            문장을 외우고, 단어를 모으고, 오늘의 기분으로 공부하는 영어 노트
          </p>
        </header>

        <div
          style={{
            ...glassCard,
            borderRadius: "28px",
            padding: "20px",
            marginBottom: "22px",
            textAlign: "center",
          }}
        >
          <h3 style={{ marginTop: 0, color: theme.text }}>오늘의 분위기 선택</h3>
          {(Object.keys(themes) as ThemeName[]).map((name) => (
            <button
              key={name}
              onClick={() => setThemeName(name)}
              onMouseDown={press}
              onMouseUp={release}
              onMouseLeave={release}
              style={{
                ...glassButton,
                background:
                  themeName === name ? themes[name].main : "rgba(255,255,255,0.38)",
                color: themeName === name ? "white" : themes[name].text,
              }}
            >
              {themes[name].emoji} {themes[name].label}
            </button>
          ))}
        </div>

        <div
          style={{
            ...glassCard,
            borderRadius: "28px",
            padding: "22px",
            marginBottom: "22px",
          }}
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="여러 영어 문장을 붙여넣으세요."
            style={{
              width: "100%",
              height: "130px",
              padding: "16px",
              fontSize: "16px",
              borderRadius: "20px",
              border: "1px solid rgba(255,255,255,0.75)",
              outline: "none",
              boxSizing: "border-box",
              resize: "vertical",
              background: "rgba(255,255,255,0.55)",
              color: "#111",
            }}
          />

          <div style={{ display: "flex", gap: "10px", marginTop: "14px", flexWrap: "wrap" }}>
            <button
              onClick={addSentences}
              onMouseDown={press}
              onMouseUp={release}
              onMouseLeave={release}
              style={{ ...mainButton, flex: 1, minWidth: "180px" }}
            >
              문장 나누기 + 자동 해석
            </button>

            <button
              onClick={() => setShowWordPage(!showWordPage)}
              onMouseDown={press}
              onMouseUp={release}
              onMouseLeave={release}
              style={{
                ...glassButton,
                background: showWordPage ? theme.main : "rgba(255,255,255,0.38)",
                color: showWordPage ? "white" : theme.text,
              }}
            >
              📘 단어장
            </button>
          </div>
        </div>

        {!showWordPage && (
          <div>
            {sentences.length === 0 && (
              <div
                style={{
                  ...glassCard,
                  borderRadius: "26px",
                  textAlign: "center",
                  color: theme.sub,
                  padding: "40px",
                }}
              >
                아직 저장된 문장이 없어요. 문장을 붙여넣고 시작해보세요.
              </div>
            )}

            {sentences.map((item) => (
              <div
                key={item.id}
                style={{
                  ...glassCard,
                  borderRadius: "30px",
                  padding: "32px",
                  marginBottom: "24px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontWeight: "bold",
                    lineHeight: "1.75",
                    color: theme.text,
                    maxWidth: "650px",
                    margin: "0 auto",
                    overflowWrap: "break-word",
                  }}
                >
                  {renderText(item.text)}
                </div>

                <p style={{ fontSize: "13px", color: theme.sub }}>
                  단어 클릭: 뜻 + 발음 / 버튼 클릭: 문장 전체 발음
                </p>

                <div style={{ marginTop: "18px" }}>
                  <button
                    onClick={() => speak(item.text)}
                    onMouseDown={press}
                    onMouseUp={release}
                    onMouseLeave={release}
                    style={{ ...mainButton, marginRight: "8px" }}
                  >
                    🔊 문장 듣기
                  </button>

                  <button
                    onClick={() => toggleTranslation(item.id)}
                    onMouseDown={press}
                    onMouseUp={release}
                    onMouseLeave={release}
                    style={{ ...glassButton, marginRight: "8px" }}
                  >
                    해석 보기
                  </button>

                  <button
                    onClick={() => deleteSentence(item.id)}
                    onMouseDown={press}
                    onMouseUp={release}
                    onMouseLeave={release}
                    style={darkButton}
                  >
                    외운 문장 삭제
                  </button>
                </div>

                {item.showTranslation && (
                  <textarea
                    value={item.translation}
                    onChange={(e) => updateTranslation(item.id, e.target.value)}
                    style={{
                      width: "100%",
                      height: "90px",
                      marginTop: "18px",
                      padding: "14px",
                      borderRadius: "18px",
                      border: "1px solid rgba(255,255,255,0.75)",
                      background: "rgba(255,255,255,0.55)",
                      fontSize: "15px",
                      boxSizing: "border-box",
                      color: "#111",
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {showWordPage && (
          <div style={{ ...glassCard, borderRadius: "30px", padding: "26px" }}>
            <h2 style={{ color: theme.text, marginTop: 0 }}>📘 저장된 단어장</h2>

            {savedWords.length === 0 && (
              <p style={{ color: theme.sub }}>
                아직 저장한 단어가 없어요. 문장 속 단어를 눌러 저장해보세요.
              </p>
            )}

            {savedWords.map((w, i) => (
              <div
                key={i}
                style={{
                  background: "rgba(255,255,255,0.42)",
                  border: "1px solid rgba(255,255,255,0.55)",
                  borderRadius: "22px",
                  padding: "18px",
                  marginBottom: "14px",
                  color: "#111",
                }}
              >
                <h3 style={{ marginTop: 0 }}>{w.word}</h3>
                <p style={{ fontWeight: "bold" }}>
                  🇰🇷 {w.korean || "한글 뜻 없음"}
                </p>
                <p style={{ lineHeight: "1.5" }}>{w.meaning}</p>

                <button onClick={() => speak(w.word)} style={mainButton}>
                  발음
                </button>

                <button onClick={() => searchGoogle(w.word)} style={{ ...glassButton, color: "#111" }}>
                  🔍 구글 뜻 찾기
                </button>

                <button
                  onClick={() => setSavedWords((prev) => prev.filter((_, idx) => idx !== i))}
                  style={{ ...glassButton, color: "#111" }}
                >
                  삭제
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedWord && (
        <div
          style={{
            ...glassCard,
            position: "fixed",
            left: "50%",
            bottom: "24px",
            transform: "translateX(-50%)",
            width: "370px",
            maxWidth: "90%",
            maxHeight: "72vh",
            overflowY: "auto",
            borderRadius: "30px",
            padding: "24px",
            textAlign: "center",
            zIndex: 9999,
            color: theme.text,
          }}
        >
          <h2 style={{ marginTop: 0 }}>{selectedWord.word}</h2>

          <input
            value={selectedWord.korean}
            onChange={(e) => updateKorean(selectedWord.word, e.target.value)}
            placeholder="한글 뜻 수정"
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "16px",
              border: "1px solid rgba(255,255,255,0.75)",
              background: "rgba(255,255,255,0.55)",
              boxSizing: "border-box",
              fontSize: "15px",
              marginBottom: "14px",
              color: "#111",
            }}
          />

          <div
            style={{
              textAlign: "left",
              lineHeight: "1.7",
              background: "rgba(255,255,255,0.38)",
              padding: "14px",
              borderRadius: "18px",
              marginBottom: "14px",
              color: "#111",
            }}
          >
            {renderText(selectedWord.meaning, "14px")}
          </div>

          {saveMessage && (
            <div style={{ marginBottom: "12px", color: theme.main, fontWeight: "bold" }}>
              {saveMessage}
            </div>
          )}

          <button
            onClick={saveWord}
            onMouseDown={press}
            onMouseUp={release}
            onMouseLeave={release}
            style={{
              ...mainButton,
              background: isSaved ? "rgba(120,120,120,0.75)" : theme.main,
            }}
          >
            {isSaved ? "저장 완료 ✔" : "단어 저장"}
          </button>

          <button onClick={() => searchGoogle(selectedWord.word)} style={glassButton}>
            🔍 구글 뜻 찾기
          </button>

          <button onClick={() => speak(selectedWord.word)} style={glassButton}>
            발음
          </button>

          <button onClick={() => setSelectedWord(null)} style={glassButton}>
            닫기
          </button>
        </div>
      )}
    </div>
  );
}