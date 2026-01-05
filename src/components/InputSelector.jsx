import { ChevronDown, Code, FileText, Globe, Image as ImageIcon, Loader2, Mic, MicOff, Send } from "lucide-react";
import { useState, useEffect, useRef } from "react";

const LANGUAGE_OPTIONS = [
  { code: "zh-TW", label: "繁體中文", speechCode: "zh-TW" },
  { code: "zh-CN", label: "简体中文", speechCode: "zh-CN" },
  { code: "en", label: "English", speechCode: "en-US" },
  { code: "ja", label: "日本語", speechCode: "ja-JP" },
  { code: "ko", label: "한국어", speechCode: "ko-KR" },
];

const InputSelector = ({ onSubmitImage, onSubmitText, onSubmitMermaid, isProcessing, selectedLanguage, onLanguageChange }) => {
  const [activeTab, setActiveTab] = useState("image");
  const [textDescription, setTextDescription] = useState("");
  const [mermaidCode, setMermaidCode] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const recognitionRef = useRef(null);
  const languageMenuRef = useRef(null);

  const currentLanguage = LANGUAGE_OPTIONS.find(lang => lang.code === selectedLanguage) || LANGUAGE_OPTIONS[0];

  // 關閉語言選單
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (languageMenuRef.current && !languageMenuRef.current.contains(event.target)) {
        setShowLanguageMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 初始化語音辨識
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = currentLanguage.speechCode;

      recognition.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript) {
          setTextDescription(prev => prev + finalTranscript);
        }
      };

      recognition.onerror = (event) => {
        console.error('語音辨識錯誤：', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          alert('請允許麥克風權限以使用語音輸入功能');
        }
      };

      recognition.onend = () => {
        if (isListening) {
          // 如果還在監聽狀態，重新開始（處理自動停止的情況）
          try {
            recognition.start();
          } catch (e) {
            setIsListening(false);
          }
        }
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [currentLanguage.speechCode]);

  // 監聽 isListening 狀態變化
  useEffect(() => {
    if (!recognitionRef.current) return;

    if (isListening) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error('無法啟動語音辨識：', e);
      }
    } else {
      recognitionRef.current.stop();
    }
  }, [isListening]);

  const toggleListening = () => {
    if (!speechSupported) {
      alert('您的瀏覽器不支援語音辨識功能，請使用 Chrome 或 Edge 瀏覽器。');
      return;
    }
    setIsListening(!isListening);
  };

  const tabs = [
    { id: "image", label: "上傳圖片", icon: ImageIcon },
    { id: "text", label: "文字/語音", icon: FileText },
    { id: "mermaid", label: "Mermaid 程式碼", icon: Code },
  ];

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onSubmitImage(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onSubmitImage(e.target.files[0]);
      e.target.value = null;
    }
  };

  const handleTextSubmit = () => {
    if (textDescription.trim()) {
      onSubmitText(textDescription.trim());
    }
  };

  const handleMermaidSubmit = () => {
    if (mermaidCode.trim()) {
      onSubmitMermaid(mermaidCode.trim());
    }
  };

  const placeholderText = `描述你的系統架構，例如：

一個電商平台，包含：
- 前端使用 React 開發的網頁應用
- 後端 API 使用 Node.js
- 資料庫使用 PostgreSQL
- 使用 Redis 做快取
- 使用 Nginx 做負載平衡
- 檔案儲存使用 AWS S3`;

  const placeholderMermaid = `graph TD
    A[用戶端] -->|HTTP 請求| B[負載平衡器]
    B --> C[API 伺服器 1]
    B --> D[API 伺服器 2]
    C --> E[(資料庫)]
    D --> E
    C -.-> F[(快取)]
    D -.-> F`;

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Language Selector */}
      <div className="flex justify-end mb-4">
        <div className="relative" ref={languageMenuRef}>
          <button
            onClick={() => setShowLanguageMenu(!showLanguageMenu)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              backgroundColor: "var(--interactive-bg)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-primary)",
            }}
          >
            <Globe className="w-4 h-4" style={{ color: "var(--accent-blue)" }} />
            {currentLanguage.label}
            <ChevronDown className={`w-4 h-4 transition-transform ${showLanguageMenu ? "rotate-180" : ""}`} />
          </button>
          {showLanguageMenu && (
            <div
              className="absolute top-full right-0 mt-2 py-1 rounded-lg shadow-lg min-w-[140px] z-20"
              style={{
                backgroundColor: "var(--bg-secondary)",
                border: "1px solid var(--border-primary)",
              }}
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => {
                    onLanguageChange(lang.code);
                    setShowLanguageMenu(false);
                  }}
                  className={`w-full px-3 py-2 text-left text-sm flex items-center gap-2 hover:bg-[var(--interactive-hover)] ${
                    lang.code === selectedLanguage ? "font-medium" : ""
                  }`}
                  style={{
                    color: lang.code === selectedLanguage ? "var(--accent-blue)" : "var(--text-primary)",
                  }}
                >
                  {lang.label}
                  {lang.code === selectedLanguage && (
                    <span className="ml-auto text-xs" style={{ color: "var(--accent-blue)" }}>✓</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tab Buttons */}
      <div
        className="flex rounded-xl p-1 mb-6"
        style={{
          backgroundColor: "var(--bg-secondary)",
          border: "1px solid var(--border-primary)",
        }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all"
              style={{
                backgroundColor: isActive ? "var(--accent-blue)" : "transparent",
                color: isActive ? "white" : "var(--text-secondary)",
              }}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="animate-in fade-in duration-300">
        {/* Image Upload Tab */}
        {activeTab === "image" && (
          <div
            className="p-12 border-2 border-dashed rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center gap-4 group hover:border-[var(--accent-blue)]"
            style={{
              borderColor: "var(--border-primary)",
              backgroundColor: "var(--bg-secondary)",
            }}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => document.getElementById("file-upload-new").click()}
          >
            <input
              type="file"
              id="file-upload-new"
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
              disabled={isProcessing}
            />

            {isProcessing ? (
              <>
                <Loader2
                  className="w-16 h-16 animate-spin"
                  style={{ color: "var(--accent-blue)" }}
                />
                <p
                  className="text-xl font-medium"
                  style={{ color: "var(--text-secondary)" }}
                >
                  正在分析系統架構...
                </p>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                  識別元件與關聯關係中
                </p>
              </>
            ) : (
              <>
                <div
                  className="p-4 rounded-full transition-colors group-hover:bg-[var(--accent-blue-glow)]"
                  style={{ backgroundColor: "var(--interactive-bg)" }}
                >
                  <ImageIcon
                    className="w-12 h-12 group-hover:text-[var(--accent-blue)]"
                    style={{ color: "var(--text-secondary)" }}
                  />
                </div>
                <div className="text-center">
                  <p
                    className="text-xl font-medium mb-2"
                    style={{ color: "var(--text-primary)" }}
                  >
                    將系統設計圖拖放到這裡
                  </p>
                  <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                    或點擊瀏覽檔案（JPG、PNG）
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {/* Text Description Tab */}
        {activeTab === "text" && (
          <div
            className="rounded-xl overflow-hidden"
            style={{
              backgroundColor: "var(--bg-secondary)",
              border: "1px solid var(--border-primary)",
            }}
          >
            <div className="relative">
              <textarea
                value={textDescription}
                onChange={(e) => setTextDescription(e.target.value)}
                placeholder={placeholderText}
                disabled={isProcessing || isListening}
                className="w-full h-64 p-4 pr-14 resize-none focus:outline-none"
                style={{
                  backgroundColor: "transparent",
                  color: "var(--text-primary)",
                }}
              />
              {/* 語音輸入按鈕 */}
              <button
                onClick={toggleListening}
                disabled={isProcessing}
                className={`absolute top-3 right-3 p-3 rounded-full transition-all ${
                  isListening
                    ? "animate-pulse"
                    : "hover:bg-[var(--interactive-hover)]"
                }`}
                style={{
                  backgroundColor: isListening ? "var(--accent-red, #ef4444)" : "var(--interactive-bg)",
                  color: isListening ? "white" : "var(--text-secondary)",
                  boxShadow: isListening ? "0 0 0 4px rgba(239, 68, 68, 0.3)" : "none",
                }}
                title={isListening ? "停止語音輸入" : "開始語音輸入"}
              >
                {isListening ? (
                  <MicOff className="w-5 h-5" />
                ) : (
                  <Mic className="w-5 h-5" />
                )}
              </button>
              {/* 語音輸入狀態提示 */}
              {isListening && (
                <div
                  className="absolute top-3 left-4 flex items-center gap-2 px-3 py-1 rounded-full text-xs"
                  style={{
                    backgroundColor: "var(--accent-red, #ef4444)",
                    color: "white",
                  }}
                >
                  <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                  正在聆聽...
                </div>
              )}
            </div>
            <div
              className="px-4 py-3 flex items-center justify-between"
              style={{
                borderTop: "1px solid var(--border-primary)",
                backgroundColor: "var(--bg-tertiary)",
              }}
            >
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                輸入文字或點擊麥克風按鈕使用語音輸入
              </p>
              <button
                onClick={handleTextSubmit}
                disabled={isProcessing || !textDescription.trim()}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: "var(--accent-blue)",
                  boxShadow: "var(--accent-blue-glow)",
                }}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    處理中...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    產生圖表
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Mermaid Code Tab */}
        {activeTab === "mermaid" && (
          <div
            className="rounded-xl overflow-hidden"
            style={{
              backgroundColor: "var(--bg-secondary)",
              border: "1px solid var(--border-primary)",
            }}
          >
            <textarea
              value={mermaidCode}
              onChange={(e) => setMermaidCode(e.target.value)}
              placeholder={placeholderMermaid}
              disabled={isProcessing}
              className="w-full h-64 p-4 resize-none focus:outline-none font-mono text-sm"
              style={{
                backgroundColor: "transparent",
                color: "var(--text-primary)",
              }}
            />
            <div
              className="px-4 py-3 flex items-center justify-between"
              style={{
                borderTop: "1px solid var(--border-primary)",
                backgroundColor: "var(--bg-tertiary)",
              }}
            >
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                直接輸入 Mermaid 語法，立即預覽圖表
              </p>
              <button
                onClick={handleMermaidSubmit}
                disabled={isProcessing || !mermaidCode.trim()}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: "var(--accent-blue)",
                  boxShadow: "var(--accent-blue-glow)",
                }}
              >
                <Code className="w-4 h-4" />
                預覽圖表
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InputSelector;
