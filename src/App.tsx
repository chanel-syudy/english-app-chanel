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

type ThemeName = "pink" | "mint" | "night" | "beige" | "clean";

const themes = {
  pink: {
    name: "🌸 Pink",
    bg: "radial-gradient(circle at top left, #ffe3ec 0, transparent 32%), radial-gradient(circle at top right, #e6ddff 0, transparent 28%), linear-gradient(135deg, #fff7ef 0%, #f8efff 46%, #ffeef4 100%)",
    main: "rgba(183,110,121,0.86)",
    text: "#111",
    sub: "#5f4b52",
  },
  mint: {
    name: "🌿 Mint",
    bg: "radial-gradient(circle at top left, #dffaf0 0, transparent 32%), radial-gradient(circle at top right, #e6f7ff 0, transparent 28%), linear-gradient(135deg, #f6fff9 0%, #eafff6 48%, #f0fbff 100%)",
    main: "rgba(78,154,130,0.86)",
    text: "#10231d",
    sub: "#45645b",
  },
  night: {
    name: "🌙 Night",
    bg: "radial-gradient(circle at top left, #405078 0, transparent 34%), radial-gradient(circle at top right, #5b426e 0, transparent 30%), linear-gradient(135deg, #161927 0%, #25233a 48%, #181b2b 100%)",
    main: "rgba(120,126,200,0.88)",
    text: "#f7f3ff",
    sub: "#d7d0e8",
  },
  beige: {
    name: "🍑 Beige",
    bg: "radial-gradient(circle at top left, #ffe6cc 0, transparent 32%), radial-gradient(circle at top right, #fff1da 0, transparent 30%), linear-gradient(135deg, #fff7ed 0%, #fff1df 48%, #ffe9d6 100%)",
    main: "rgba(194,126,79,0.86)",
    text: "#1f1711",
    sub: "#745847",
  },
  clean: {
    name: "☁️ Clean",
    bg: "radial-gradient(circle at top left, #eef5ff 0, transparent 34%), radial-gradient(circle at top right, #ffffff 0, transparent 30%), linear-gradient(135deg, #ffffff 0%, #f4f7fb 48%, #edf4ff 100%)",
    main: "rgba(90,120,170,0.86)",
    text: "#111827",
    sub: "#5d6675",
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
  const [theme, setTheme] = useState<ThemeName>("pink");

  const currentTheme = themes[theme];

  useEffect(() => {
    const s = localStorage.getItem("sentenceData");
    const w = localStorage.getItem("wordCache");
    const sw = localStorage.getItem("savedWords");
    const savedTheme = localStorage.getItem("appTheme") as ThemeName | null;

    if (s) setSentences(JSON.parse(s));
    if (w) setWordCache(JSON.parse(w));
    if (sw) setSavedWords(JSON.parse(sw));
    if (savedTheme && themes[savedTheme]) setTheme(savedTheme);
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
    localStorage.setItem("appTheme", theme);
  }, [theme]);

  const glassCard = {
    background: "rgba(255,255,255,0.42)",
    backdropFilter: "blur(18px)",
    WebkitBackdropFilter: "blur(18px)",
    border: "1px solid rgba(255,255,255,0.62)",
    boxShadow: "0 14px 38px rgba(120,80,100,0.18)",
  };

  const glassButton = {
    padding: "10px 16px",
    borderRadius: "16px",
    border: "1px solid rgba(255,255,255,0.7)",
    background: "rgba(255,255,255,0.38)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    color: currentTheme.text,
    fontWeight: "bold",
    cursor: "pointer",
    boxShadow: "0 7px 18px rgba(120,80,100,0.12)",
    transition: "transform 0.12s ease, background 0.2s ease",
  };

  const pinkButton = {
    ...glassButton,
    background: currentTheme.main,
    color: "white",
    boxShadow: "0 9px 22px rgba(120,80,100,0.24)",
  };

  const darkButton = {
    ...glassButton,
    background: "rgba(60,60,60,0.82)",
    color: "white",
  };

  const press = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.transform = "scale(0.96)";
  };

  const release = (e: React.MouseEvent<HTMLButtonElement>) => {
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
      return data.responseData.translatedText || "해석 실패";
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

    setSentences([...sentences, ...newItems]);
    setInput("");
  };

  const deleteSentence = (id: number) => {
    setSentences(sentences.filter((s) => s.id !== id));
  };

  const toggleTranslation = (id: number) => {
    setSentences(
      sentences.map((s) =>
        s.id === id ? { ...s, showTranslation: !s.showTranslation } : s
      )
    );
  };

  const updateTranslation = (id: number, value: string) => {
    setSentences(
      sentences.map((s) => (s.id === id ? { ...s, translation: value } : s))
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

      const transRes = await fetch(
        `https://api.mymemory.translated.net/get?q=${cleaned}&langpair=en|ko`
      );
      const transData = await transRes.json();

      const korean = transData?.responseData?.translatedText || "";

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

    setSavedWords([...savedWords, selectedWord]);
    setSaveMessage("단어장에 저장했어요 ✨");
    setTimeout(() => setSaveMessage(""), 1600);
  };

  const updateKorean = (word: string, value: string) => {
    const updatedWord = {
      ...(wordCache[word] || { word, meaning: selectedWord?.meaning || "" }),
      korean: value,
    };

    const updated = {
      ...wordCache,
      [word]: updatedWord,
    };

    setWordCache(updated);
    setSelectedWord(updatedWord);

    setSavedWords(
      savedWords.map((w) => (w.word === word ? { ...w, korean: value } : w))
    );
  };

  const searchGoogle = (word: string) => {
    window.open(
      `https://www.google.com/search?q=${encodeURIComponent(word + " 뜻 영어")}`,
      "_blank"
    );
  };

  const renderText = (text: string, size = "26px") =>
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
            borderBottom: `2px dotted ${currentTheme.main}`,
            fontSize: size,
            color: currentTheme.text,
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
        color: currentTheme.text,
        background: currentTheme.bg,
        transition: "background 0.4s ease",
      }}
    >
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <header style={{ textAlign: "center", marginBottom: "24px" }}>
          <h1
            style={{
              fontSize: "34px",
              marginBottom: "8px",
              color: currentTheme.text,
            }}
          >
            Chanel Sentence Notebook
          </h1>
          <p style={{ color: currentTheme.sub, margin: 0 }}>
            문장을 외우고, 단어를 모으고, 오늘의 기분으로 공부하는 영어 노트
          </p>
        </header>

        <div
          style={{
            ...glassCard,
            borderRadius: "28px",
            padding: "16px",
            marginBottom: "18px",
            textAlign: "center",
          }}
        >
          <p style={{ marginTop: 0, color: currentTheme.sub, fontWeight: "bold" }}>
            오늘의 분위기 선택
          </p>

          <div
            style={{
              display: "flex",
              gap: "8px",
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {(Object.keys(themes) as ThemeName[]).map((key) => (
              <button
                key={key}
                onClick={() => setTheme(key)}
                onMouseDown={press}
                onMouseUp={release}
                onMouseLeave={release}
                style={{
                  ...glassButton,
                  background:
                    theme === key ? themes[key].main : "rgba(255,255,255,0.35)",
                  color: theme === key ? "white" : currentTheme.text,
                }}
              >
                {themes[key].name}
              </button>
            ))}
          </div>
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

          <div
            style={{
              display: "flex",
              gap: "10px",
              marginTop: "14px",
              flexWrap: "wrap",
            }}
          >
            <button
              onClick={addSentences}
              onMouseDown={press}
              onMouseUp={release}
              onMouseLeave={release}
              style={{ ...pinkButton, flex: 1, minWidth: "180px" }}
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
                background: showWordPage
                  ? currentTheme.main
                  : "rgba(255,255,255,0.38)",
                color: showWordPage ? "white" : currentTheme.text,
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
                  color: currentTheme.sub,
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
                  onClick={() => speak(item.text)}
                  style={{
                    fontWeight: "bold",
                    lineHeight: "1.75",
                    cursor: "pointer",
                    color: currentTheme.text,
                  }}
                >
                  {renderText(item.text)}
                </div>

                <p style={{ fontSize: "13px", color: currentTheme.sub }}>
                  문장 클릭: 전체 발음 / 단어 클릭: 뜻 + 발음
                </p>

                <div style={{ marginTop: "18px" }}>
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
                    onChange={(e) =>
                      updateTranslation(item.id, e.target.value)
                    }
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
          <div
            style={{
              ...glassCard,
              borderRadius: "30px",
              padding: "26px",
            }}
          >
            <h2 style={{ color: currentTheme.text, marginTop: 0 }}>
              📘 저장된 단어장
            </h2>

            {savedWords.length === 0 && (
              <p style={{ color: currentTheme.sub }}>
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
                  backdropFilter: "blur(12px)",
                }}
              >
                <h3 style={{ margin: "0 0 8px", color: currentTheme.text }}>
                  {w.word}
                </h3>
                <p style={{ fontWeight: "bold" }}>
                  🇰🇷 {w.korean || "한글 뜻 없음"}
                </p>
                <p style={{ lineHeight: "1.5" }}>{w.meaning}</p>

                <button
                  onClick={() => speak(w.word)}
                  onMouseDown={press}
                  onMouseUp={release}
                  onMouseLeave={release}
                  style={{ ...pinkButton, marginRight: "8px" }}
                >
                  발음
                </button>

                <button
                  onClick={() => searchGoogle(w.word)}
                  onMouseDown={press}
                  onMouseUp={release}
                  onMouseLeave={release}
                  style={{ ...glassButton, marginRight: "8px" }}
                >
                  🔍 구글 뜻 찾기
                </button>

                <button
                  onClick={() =>
                    setSavedWords(savedWords.filter((_, idx) => idx !== i))
                  }
                  onMouseDown={press}
                  onMouseUp={release}
                  onMouseLeave={release}
                  style={glassButton}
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
          }}
        >
          <h2 style={{ marginTop: 0, color: currentTheme.text }}>
            {selectedWord.word}
          </h2>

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
            }}
          >
            {renderText(selectedWord.meaning, "14px")}
          </div>

          {saveMessage && (
            <div
              style={{
                marginBottom: "12px",
                color: currentTheme.text,
                fontWeight: "bold",
              }}
            >
              {saveMessage}
            </div>
          )}

          <button
            onClick={saveWord}
            onMouseDown={press}
            onMouseUp={release}
            onMouseLeave={release}
            style={{
              ...pinkButton,
              background: isSaved ? "rgba(120,120,120,0.75)" : currentTheme.main,
              marginRight: "8px",
            }}
          >
            {isSaved ? "저장 완료 ✔" : "단어 저장"}
          </button>

          <button
            onClick={() => searchGoogle(selectedWord.word)}
            onMouseDown={press}
            onMouseUp={release}
            onMouseLeave={release}
            style={{ ...glassButton, marginRight: "8px" }}
          >
            🔍 구글 뜻 찾기
          </button>

          <button
            onClick={() => speak(selectedWord.word)}
            onMouseDown={press}
            onMouseUp={release}
            onMouseLeave={release}
            style={{ ...glassButton, marginRight: "8px" }}
          >
            발음
          </button>

          <button
            onClick={() => setSelectedWord(null)}
            onMouseDown={press}
            onMouseUp={release}
            onMouseLeave={release}
            style={glassButton}
          >
            닫기
          </button>
        </div>
      )}
    </div>
  );
}