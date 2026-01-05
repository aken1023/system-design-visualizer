import { Check, Copy, Download, FileCode, FileImage, Film, Loader2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import mermaid from "mermaid";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "../hooks/useTheme";
import { exportMermaidCode, exportMermaidAsSvg, exportMermaidAsPng, exportMermaidAsGif } from "../services/exportService";

const MermaidDisplay = ({ chart }) => {
  const containerRef = useRef(null);
  const wrapperRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [copied, setCopied] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isExportingGif, setIsExportingGif] = useState(false);
  const [gifProgress, setGifProgress] = useState({ percent: 0, message: '' });
  const { themeName } = useTheme();

  // Re-initialize mermaid when theme changes
  useEffect(() => {
    mermaid.initialize({
      startOnLoad: true,
      theme: themeName === "dark" ? "dark" : "default",
      securityLevel: "loose",
      flowchart: {
        useMaxWidth: false,
        htmlLabels: true,
      },
    });
  }, [themeName]);

  useEffect(() => {
    if (containerRef.current && chart) {
      mermaid.render(`mermaid-${Date.now()}`, chart).then(({ svg }) => {
        containerRef.current.innerHTML = svg;
      });
    }
  }, [chart, themeName]);

  const handleZoomIn = () => setScale((s) => Math.min(s + 0.2, 3));
  const handleZoomOut = () => setScale((s) => Math.max(s - 0.2, 0.5));
  const handleReset = () => setScale(1);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(chart);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("複製失敗：", err);
    }
  };

  const handleExportMermaid = () => {
    exportMermaidCode(chart, 'mermaid-diagram');
    setShowExportMenu(false);
  };

  const handleExportSvg = () => {
    if (containerRef.current) {
      exportMermaidAsSvg(containerRef.current, 'mermaid-diagram');
    }
    setShowExportMenu(false);
  };

  const handleExportPng = async () => {
    if (containerRef.current) {
      try {
        await exportMermaidAsPng(containerRef.current, 'mermaid-diagram');
      } catch (err) {
        console.error("匯出 PNG 失敗：", err);
      }
    }
    setShowExportMenu(false);
  };

  const handleExportGif = async () => {
    if (containerRef.current) {
      setShowExportMenu(false);
      setIsExportingGif(true);
      setGifProgress({ percent: 0, message: '準備中...' });
      try {
        await exportMermaidAsGif(containerRef.current, 'mermaid-diagram', (percent, message) => {
          setGifProgress({ percent, message });
        });
      } catch (err) {
        console.error("匯出 GIF 失敗：", err);
      } finally {
        setIsExportingGif(false);
      }
    }
  };

  return (
    <div
      className="w-full h-full relative rounded-lg overflow-hidden flex flex-col"
      style={{ backgroundColor: "var(--bg-primary)" }}
    >
      {/* Toolbar */}
      <div
        className="absolute top-4 right-4 z-10 flex items-center gap-2 backdrop-blur-sm p-1.5 rounded-lg"
        style={{
          backgroundColor: "var(--bg-secondary)",
          border: "1px solid var(--border-primary)",
          boxShadow: "var(--shadow-xl)",
        }}
      >
        <button
          onClick={handleZoomOut}
          className="p-1.5 rounded transition-colors"
          style={{ color: "var(--text-secondary)" }}
          title="縮小"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span
          className="text-xs font-mono w-8 text-center"
          style={{ color: "var(--text-muted)" }}
        >
          {Math.round(scale * 100)}%
        </span>
        <button
          onClick={handleZoomIn}
          className="p-1.5 rounded transition-colors"
          style={{ color: "var(--text-secondary)" }}
          title="放大"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <div
          className="w-px h-4 mx-1"
          style={{ backgroundColor: "var(--border-primary)" }}
        />
        <button
          onClick={handleReset}
          className="p-1.5 rounded transition-colors"
          style={{ color: "var(--text-secondary)" }}
          title="重設縮放"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <div
          className="w-px h-4 mx-1"
          style={{ backgroundColor: "var(--border-primary)" }}
        />
        <button
          onClick={handleCopy}
          className="p-1.5 rounded transition-colors"
          style={{
            color: copied ? "var(--accent-emerald)" : "var(--text-secondary)",
          }}
          title="複製 Mermaid 程式碼"
        >
          {copied ? (
            <Check className="w-4 h-4" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
        </button>
        <div
          className="w-px h-4 mx-1"
          style={{ backgroundColor: "var(--border-primary)" }}
        />
        <div className="relative">
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="p-1.5 rounded transition-colors"
            style={{ color: "var(--text-secondary)" }}
            title="匯出"
          >
            <Download className="w-4 h-4" />
          </button>
          {showExportMenu && (
            <div
              className="absolute top-full right-0 mt-2 py-1 rounded-lg shadow-lg min-w-[140px] z-20"
              style={{
                backgroundColor: "var(--bg-secondary)",
                border: "1px solid var(--border-primary)",
              }}
            >
              <button
                onClick={handleExportMermaid}
                className="w-full px-3 py-2 text-left text-sm flex items-center gap-2 hover:bg-[var(--interactive-hover)]"
                style={{ color: "var(--text-primary)" }}
              >
                <FileCode className="w-4 h-4" />
                匯出 .mmd
              </button>
              <button
                onClick={handleExportSvg}
                className="w-full px-3 py-2 text-left text-sm flex items-center gap-2 hover:bg-[var(--interactive-hover)]"
                style={{ color: "var(--text-primary)" }}
              >
                <FileImage className="w-4 h-4" />
                匯出 SVG
              </button>
              <button
                onClick={handleExportPng}
                className="w-full px-3 py-2 text-left text-sm flex items-center gap-2 hover:bg-[var(--interactive-hover)]"
                style={{ color: "var(--text-primary)" }}
              >
                <FileImage className="w-4 h-4" />
                匯出 PNG
              </button>
              <button
                onClick={handleExportGif}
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
      </div>

      {/* GIF Export Progress Overlay */}
      {isExportingGif && (
        <div
          className="absolute inset-0 z-20 flex items-center justify-center backdrop-blur-sm"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        >
          <div
            className="p-6 rounded-xl shadow-xl text-center"
            style={{
              backgroundColor: "var(--bg-secondary)",
              border: "1px solid var(--border-primary)",
            }}
          >
            <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4" style={{ color: "var(--accent-blue)" }} />
            <p className="text-sm font-medium mb-2" style={{ color: "var(--text-primary)" }}>
              {gifProgress.message}
            </p>
            <div className="w-48 h-2 rounded-full overflow-hidden" style={{ backgroundColor: "var(--bg-tertiary)" }}>
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${gifProgress.percent}%`,
                  backgroundColor: "var(--accent-blue)",
                }}
              />
            </div>
            <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
              {gifProgress.percent}%
            </p>
          </div>
        </div>
      )}

      {/* Diagram Container */}
      <div ref={wrapperRef} className="flex-1 overflow-auto p-4 flex" onClick={() => setShowExportMenu(false)}>
        <div
          className="m-auto transition-transform duration-200 origin-center"
          style={{ transform: `scale(${scale})` }}
        >
          <div ref={containerRef} />
        </div>
      </div>
    </div>
  );
};

export default MermaidDisplay;
