import {
  Activity,
  ArrowDown,
  ArrowLeft,
  Code,
  Download,
  FileCode,
  FileImage,
  FileJson,
  Film,
  Image as ImageIcon,
  Layout,
  Loader2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ReactFlowProvider } from "reactflow";
import { exportFlowDataAsJSON, exportReactFlowAsGif } from "./services/exportService";
import { toPng } from "html-to-image";
import InfoPanel from "./components/InfoPanel";
import InputSelector from "./components/InputSelector";
import MermaidDisplay from "./components/MermaidDisplay";
import SystemDiagram from "./components/SystemDiagram";
import ThemeToggle from "./components/ThemeToggle";
import {
  convertMermaidToFlow,
  generateMermaidFromImage,
  generateMermaidFromText,
} from "./services/analysisService";

function App() {
  const [graphData, setGraphData] = useState(null);
  const [mermaidCode, setMermaidCode] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);
  const [showFlowExportMenu, setShowFlowExportMenu] = useState(false);
  const [diagramLanguage, setDiagramLanguage] = useState("zh-TW");
  const [isExportingGif, setIsExportingGif] = useState(false);
  const [gifProgress, setGifProgress] = useState({ percent: 0, message: '' });

  const interactiveSectionRef = useRef(null);
  const flowDiagramRef = useRef(null);

  const handleImageUpload = async (file) => {
    console.log("應用程式：handleImageUpload 被呼叫，檔案：", file);

    // Create a local URL for the uploaded image to display it
    const objectUrl = URL.createObjectURL(file);
    setUploadedImageUrl(objectUrl);

    setIsAnalyzing(true);
    try {
      console.log("應用程式：正在呼叫 generateMermaidFromImage...");
      const code = await generateMermaidFromImage(file, diagramLanguage);
      console.log("應用程式：generateMermaidFromImage 回傳：", code);
      setMermaidCode(code);
    } catch (error) {
      console.error("分析失敗：", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTextSubmit = async (description) => {
    console.log("應用程式：handleTextSubmit 被呼叫，描述：", description);

    setIsAnalyzing(true);
    try {
      console.log("應用程式：正在呼叫 generateMermaidFromText...");
      const code = await generateMermaidFromText(description, diagramLanguage);
      console.log("應用程式：generateMermaidFromText 回傳：", code);
      setMermaidCode(code);
    } catch (error) {
      console.error("分析失敗：", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleMermaidSubmit = (code) => {
    console.log("應用程式：handleMermaidSubmit 被呼叫");
    setMermaidCode(code);
  };

  const handleConvertToInteractive = async () => {
    if (!mermaidCode) return;
    setIsConverting(true);
    try {
      console.log("應用程式：正在呼叫 convertMermaidToFlow...");
      const data = await convertMermaidToFlow(mermaidCode);
      console.log("應用程式：convertMermaidToFlow 回傳：", data);
      setGraphData(data);

      // Scroll to interactive section after a short delay to allow render
      setTimeout(() => {
        interactiveSectionRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (error) {
      console.error("轉換失敗：", error);
    } finally {
      setIsConverting(false);
    }
  };

  const handleReset = () => {
    setGraphData(null);
    setMermaidCode(null);
    setUploadedImageUrl(null);
    setSelectedNode(null);
  };

  const handleExportFlowJson = () => {
    if (graphData) {
      exportFlowDataAsJSON(graphData, 'flow-diagram');
    }
    setShowFlowExportMenu(false);
  };

  const handleExportFlowPng = async () => {
    if (flowDiagramRef.current) {
      try {
        const viewport = flowDiagramRef.current.querySelector('.react-flow__viewport');
        if (viewport) {
          const dataUrl = await toPng(viewport, {
            backgroundColor: '#ffffff',
            pixelRatio: 2,
          });
          const link = document.createElement('a');
          link.download = 'flow-diagram.png';
          link.href = dataUrl;
          link.click();
          console.log("應用程式：Flow 圖表已匯出為 PNG");
        }
      } catch (err) {
        console.error("匯出 PNG 失敗：", err);
        alert('匯出圖片失敗，請嘗試使用瀏覽器截圖功能。');
      }
    }
    setShowFlowExportMenu(false);
  };

  const handleExportFlowGif = async () => {
    if (flowDiagramRef.current) {
      setShowFlowExportMenu(false);
      setIsExportingGif(true);
      setGifProgress({ percent: 0, message: '準備中...' });
      try {
        await exportReactFlowAsGif(flowDiagramRef.current, 'flow-diagram', (percent, message) => {
          setGifProgress({ percent, message });
        });
      } catch (err) {
        console.error("匯出 GIF 失敗：", err);
      } finally {
        setIsExportingGif(false);
      }
    }
  };

  // Clean up object URL when component unmounts or image changes
  useEffect(() => {
    return () => {
      if (uploadedImageUrl) {
        URL.revokeObjectURL(uploadedImageUrl);
      }
    };
  }, [uploadedImageUrl]);

  const showDashboard = uploadedImageUrl || mermaidCode || graphData;

  return (
    <div
      className="min-h-screen flex flex-col font-sans selection:bg-blue-500/30"
      style={{
        backgroundColor: "var(--bg-primary)",
        color: "var(--text-primary)",
      }}
    >
      {/* Header */}
      <header
        className="border-b backdrop-blur-md sticky top-0 z-50"
        style={{
          borderColor: "var(--border-primary)",
          backgroundColor: "var(--bg-elevated)",
          boxShadow: "var(--shadow-lg)",
        }}
      >
        <div className="max-w-[1920px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="p-2 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg shadow-lg"
              style={{ boxShadow: "var(--accent-blue-glow)" }}
            >
              <Layout className="w-5 h-5 text-white" />
            </div>
            <h1
              className="text-lg font-bold tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              系統架構視覺化工具
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {showDashboard && (
              <button
                onClick={handleReset}
                className="group flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
                style={{
                  backgroundColor: "var(--interactive-bg)",
                  color: "var(--text-primary)",
                  border: "1px solid var(--border-primary)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "var(--interactive-hover)";
                  e.currentTarget.style.borderColor = "var(--border-hover)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "var(--interactive-bg)";
                  e.currentTarget.style.borderColor = "var(--border-primary)";
                }}
              >
                <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
                上傳新設計
              </button>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative">
        {!showDashboard ? (
          <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center p-6 animate-in fade-in duration-700">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <div
                className="inline-flex items-center justify-center p-4 mb-6 rounded-full"
                style={{
                  backgroundColor: "var(--accent-blue-glow)",
                  border: "1px solid var(--accent-blue)",
                }}
              >
                <Activity
                  className="w-8 h-8"
                  style={{ color: "var(--accent-blue)" }}
                />
              </div>
              <h2
                className="text-4xl md:text-5xl font-bold mb-6 tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                讓你的架構圖活起來
              </h2>
              <p
                className="text-lg leading-relaxed max-w-xl mx-auto"
                style={{ color: "var(--text-secondary)" }}
              >
                上傳圖片、輸入文字描述或直接編寫 Mermaid 程式碼，
                讓 AI 將其轉換為可互動、可探索的圖表。
              </p>
            </div>
            <InputSelector
              onSubmitImage={handleImageUpload}
              onSubmitText={handleTextSubmit}
              onSubmitMermaid={handleMermaidSubmit}
              isProcessing={isAnalyzing}
              selectedLanguage={diagramLanguage}
              onLanguageChange={setDiagramLanguage}
            />
          </div>
        ) : (
          <div className="flex flex-col p-6 gap-6 max-w-[1920px] mx-auto">
            {/* Row 1: Source Materials */}
            <div className="flex flex-col lg:flex-row gap-6 h-[600px]">
              {/* Top Left: Original Image (35%) */}
              <div
                className="lg:w-[35%] flex flex-col rounded-xl overflow-hidden"
                style={{
                  border: "1px solid var(--border-secondary)",
                  backgroundColor: "var(--bg-secondary)",
                }}
              >
                <div
                  className="px-5 py-3 flex items-center gap-2.5"
                  style={{
                    borderBottom: "1px solid var(--border-secondary)",
                    backgroundColor: "var(--bg-tertiary)",
                  }}
                >
                  <ImageIcon
                    className="w-4 h-4"
                    style={{ color: "var(--accent-blue)" }}
                  />
                  <h3
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    原始設計圖
                  </h3>
                </div>
                <div
                  className="flex-1 p-6 overflow-auto flex items-center justify-center"
                  style={{ backgroundColor: "var(--bg-overlay)" }}
                >
                  {uploadedImageUrl ? (
                    <img
                      src={uploadedImageUrl}
                      alt="原始系統設計圖"
                      className="max-w-full max-h-full object-contain rounded-lg"
                      style={{
                        boxShadow: "var(--shadow-xl)",
                        border: "1px solid var(--border-primary)",
                      }}
                    />
                  ) : (
                    <div
                      className="text-sm text-center"
                      style={{ color: "var(--text-muted)" }}
                    >
                      <p>使用文字或 Mermaid 輸入模式</p>
                      <p className="mt-1">無原始圖片</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Top Right: Mermaid Diagram (65%) */}
              <div
                className="lg:w-[65%] flex flex-col rounded-xl overflow-hidden"
                style={{
                  border: "1px solid var(--border-secondary)",
                  backgroundColor: "var(--bg-secondary)",
                }}
              >
                <div
                  className="px-5 py-3 flex items-center justify-between"
                  style={{
                    borderBottom: "1px solid var(--border-secondary)",
                    backgroundColor: "var(--bg-tertiary)",
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <Code
                      className="w-4 h-4"
                      style={{ color: "var(--accent-purple)" }}
                    />
                    <h3
                      className="text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      Mermaid 定義
                    </h3>
                  </div>
                  {mermaidCode && !graphData && (
                    <button
                      onClick={handleConvertToInteractive}
                      disabled={isConverting}
                      className="group flex items-center gap-2 px-4 py-1.5 rounded-md text-white text-xs font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{
                        backgroundColor: "var(--accent-blue)",
                        boxShadow: "var(--accent-blue-glow)",
                      }}
                    >
                      {isConverting
                        ? "轉換中..."
                        : "轉換為互動圖表"}
                      <ArrowDown className="w-3 h-3 transition-transform group-hover:translate-y-0.5" />
                    </button>
                  )}
                </div>
                <div
                  className="flex-1 p-4 overflow-hidden relative"
                  style={{ backgroundColor: "var(--bg-primary)" }}
                >
                  {mermaidCode ? (
                    <MermaidDisplay chart={mermaidCode} />
                  ) : isAnalyzing ? (
                    <div
                      className="h-full flex flex-col items-center justify-center gap-3 animate-pulse"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      <div
                        className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
                        style={{
                          borderColor: "var(--accent-blue)",
                          borderTopColor: "transparent",
                        }}
                      />
                      <span className="text-sm">
                        正在產生 Mermaid 圖表...
                      </span>
                    </div>
                  ) : (
                    <div
                      className="h-full flex items-center justify-center text-sm"
                      style={{ color: "var(--text-muted)" }}
                    >
                      等待分析中...
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Row 2: Interactive Diagram (Full Width) */}
            <div
              ref={interactiveSectionRef}
              className="h-[800px] flex flex-col rounded-xl overflow-hidden"
              style={{
                border: "1px solid var(--border-secondary)",
                backgroundColor: "var(--bg-secondary)",
              }}
            >
              <div
                className="px-5 py-3 flex items-center justify-between"
                style={{
                  borderBottom: "1px solid var(--border-secondary)",
                  backgroundColor: "var(--bg-tertiary)",
                }}
              >
                <div className="flex items-center gap-2.5">
                  <Activity
                    className="w-4 h-4"
                    style={{ color: "var(--accent-emerald)" }}
                  />
                  <h3
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    互動式視覺化
                  </h3>
                </div>
                {graphData && (
                  <div className="relative">
                    <button
                      onClick={() => setShowFlowExportMenu(!showFlowExportMenu)}
                      className="group flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all"
                      style={{
                        backgroundColor: "var(--interactive-bg)",
                        color: "var(--text-primary)",
                        border: "1px solid var(--border-primary)",
                      }}
                    >
                      <Download className="w-3.5 h-3.5" />
                      匯出
                    </button>
                    {showFlowExportMenu && (
                      <div
                        className="absolute top-full right-0 mt-2 py-1 rounded-lg shadow-lg min-w-[140px] z-20"
                        style={{
                          backgroundColor: "var(--bg-secondary)",
                          border: "1px solid var(--border-primary)",
                        }}
                      >
                        <button
                          onClick={handleExportFlowJson}
                          className="w-full px-3 py-2 text-left text-sm flex items-center gap-2 hover:bg-[var(--interactive-hover)]"
                          style={{ color: "var(--text-primary)" }}
                        >
                          <FileJson className="w-4 h-4" />
                          匯出 JSON
                        </button>
                        <button
                          onClick={handleExportFlowPng}
                          className="w-full px-3 py-2 text-left text-sm flex items-center gap-2 hover:bg-[var(--interactive-hover)]"
                          style={{ color: "var(--text-primary)" }}
                        >
                          <FileImage className="w-4 h-4" />
                          匯出 PNG
                        </button>
                        <button
                          onClick={handleExportFlowGif}
                          disabled={isExportingGif}
                          className="w-full px-3 py-2 text-left text-sm flex items-center gap-2 hover:bg-[var(--interactive-hover)] disabled:opacity-50"
                          style={{ color: "var(--text-primary)" }}
                        >
                          <Film className="w-4 h-4" />
                          匯出 GIF 動畫
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div
                className="flex-1 relative"
                style={{ backgroundColor: "var(--bg-primary)" }}
                onClick={() => setShowFlowExportMenu(false)}
              >
                {graphData ? (
                  <div ref={flowDiagramRef} className="w-full h-full">
                    <ReactFlowProvider>
                      <SystemDiagram
                        initialNodes={graphData.nodes}
                        initialEdges={graphData.edges}
                        onNodeClick={setSelectedNode}
                      />
                    </ReactFlowProvider>
                    <InfoPanel
                      node={selectedNode}
                      onClose={() => setSelectedNode(null)}
                    />
                  </div>
                ) : (
                  <div
                    className="h-full flex flex-col items-center justify-center p-8 text-center"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {mermaidCode ? (
                      <div className="max-w-md space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div
                          className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center"
                          style={{
                            backgroundColor: "var(--bg-tertiary)",
                            border: "1px solid var(--border-secondary)",
                            boxShadow: "var(--shadow-xl)",
                          }}
                        >
                          <Activity
                            className="w-8 h-8"
                            style={{ color: "var(--accent-blue)" }}
                          />
                        </div>
                        <h3
                          className="text-xl font-semibold"
                          style={{ color: "var(--text-primary)" }}
                        >
                          準備進行視覺化
                        </h3>
                        <p style={{ color: "var(--text-secondary)" }}>
                          請檢視上方的 Mermaid 圖表。準備好後，
                          點擊「轉換為互動圖表」來產生可探索的圖表。
                        </p>
                        <button
                          onClick={handleConvertToInteractive}
                          disabled={isConverting}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-white font-medium transition-all disabled:opacity-50"
                          style={{
                            backgroundColor: "var(--accent-blue)",
                            boxShadow: "var(--accent-blue-glow)",
                          }}
                        >
                          {isConverting
                            ? "轉換中..."
                            : "轉換為互動圖表"}
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-4 opacity-50">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center"
                          style={{
                            backgroundColor: "var(--bg-tertiary)",
                            border: "1px solid var(--border-secondary)",
                          }}
                        >
                          <ImageIcon className="w-6 h-6" />
                        </div>
                        <p>上傳圖片以開始分析。</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Author Credit */}
      <div
        className="fixed bottom-4 right-4 px-3 py-1.5 rounded-lg text-xs font-medium z-40"
        style={{
          backgroundColor: "var(--bg-secondary)",
          color: "var(--text-muted)",
          border: "1px solid var(--border-primary)",
          boxShadow: "var(--shadow-lg)",
        }}
      >
        一怒之下就寫code
      </div>

      {/* GIF Export Progress Overlay */}
      {isExportingGif && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        >
          <div
            className="p-8 rounded-xl shadow-xl text-center"
            style={{
              backgroundColor: "var(--bg-secondary)",
              border: "1px solid var(--border-primary)",
            }}
          >
            <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" style={{ color: "var(--accent-blue)" }} />
            <p className="text-base font-medium mb-2" style={{ color: "var(--text-primary)" }}>
              {gifProgress.message}
            </p>
            <div className="w-64 h-2 rounded-full overflow-hidden" style={{ backgroundColor: "var(--bg-tertiary)" }}>
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${gifProgress.percent}%`,
                  backgroundColor: "var(--accent-blue)",
                }}
              />
            </div>
            <p className="text-sm mt-2" style={{ color: "var(--text-muted)" }}>
              {gifProgress.percent}%
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
