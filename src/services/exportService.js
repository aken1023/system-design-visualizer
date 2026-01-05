/**
 * 匯出服務 - 提供各種匯出功能
 */

import GIF from 'gif.js';

/**
 * 匯出 Mermaid 程式碼為文字檔
 * @param {string} mermaidCode - Mermaid 程式碼
 * @param {string} filename - 檔案名稱（不含副檔名）
 */
export const exportMermaidCode = (mermaidCode, filename = 'diagram') => {
    const blob = new Blob([mermaidCode], { type: 'text/plain;charset=utf-8' });
    downloadBlob(blob, `${filename}.mmd`);
    console.log("匯出服務：Mermaid 程式碼已匯出");
};

/**
 * 匯出 Flow 資料為 JSON 檔
 * @param {Object} flowData - 包含 nodes 和 edges 的物件
 * @param {string} filename - 檔案名稱（不含副檔名）
 */
export const exportFlowDataAsJSON = (flowData, filename = 'flow-data') => {
    const jsonString = JSON.stringify(flowData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    downloadBlob(blob, `${filename}.json`);
    console.log("匯出服務：Flow 資料已匯出為 JSON");
};

/**
 * 匯出 SVG 元素為 PNG 圖片
 * @param {HTMLElement} svgElement - SVG 元素
 * @param {string} filename - 檔案名稱（不含副檔名）
 * @param {number} scale - 縮放比例（預設 2 倍以獲得高解析度）
 */
export const exportSvgAsPng = async (svgElement, filename = 'diagram', scale = 2) => {
    try {
        // 複製 SVG 以避免修改原始元素
        const clonedSvg = svgElement.cloneNode(true);

        // 取得 SVG 的尺寸
        const bbox = svgElement.getBBox ? svgElement.getBBox() : { width: 800, height: 600 };
        const width = svgElement.clientWidth || bbox.width || 800;
        const height = svgElement.clientHeight || bbox.height || 600;

        // 設定 SVG 屬性
        clonedSvg.setAttribute('width', width);
        clonedSvg.setAttribute('height', height);

        // 將 SVG 轉換為字串
        const serializer = new XMLSerializer();
        let svgString = serializer.serializeToString(clonedSvg);

        // 確保 SVG 有正確的命名空間
        if (!svgString.includes('xmlns')) {
            svgString = svgString.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
        }

        // 建立圖片
        const img = new Image();
        const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);

        return new Promise((resolve, reject) => {
            img.onload = () => {
                // 建立 canvas
                const canvas = document.createElement('canvas');
                canvas.width = width * scale;
                canvas.height = height * scale;

                const ctx = canvas.getContext('2d');
                ctx.scale(scale, scale);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, width, height);
                ctx.drawImage(img, 0, 0);

                // 匯出為 PNG
                canvas.toBlob((blob) => {
                    if (blob) {
                        downloadBlob(blob, `${filename}.png`);
                        console.log("匯出服務：圖片已匯出為 PNG");
                        resolve();
                    } else {
                        reject(new Error('無法建立圖片 Blob'));
                    }
                }, 'image/png');

                URL.revokeObjectURL(url);
            };

            img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error('無法載入 SVG 圖片'));
            };

            img.src = url;
        });
    } catch (error) {
        console.error("匯出服務：匯出 PNG 失敗", error);
        throw error;
    }
};

/**
 * 匯出 React Flow 畫布為 PNG 圖片
 * @param {Function} getNodes - 取得節點的函數
 * @param {Function} getEdges - 取得邊的函數
 * @param {string} filename - 檔案名稱
 */
export const exportReactFlowAsPng = async (reactFlowWrapper, filename = 'flow-diagram') => {
    try {
        // 找到 React Flow 的視口元素
        const viewport = reactFlowWrapper.querySelector('.react-flow__viewport');
        if (!viewport) {
            throw new Error('找不到 React Flow 視口');
        }

        // 使用 html2canvas 或類似方法
        // 這裡我們使用簡化的方法：擷取整個容器
        const { toPng } = await import('html-to-image');

        const dataUrl = await toPng(viewport, {
            backgroundColor: '#ffffff',
            pixelRatio: 2,
        });

        // 將 dataUrl 轉換為 Blob 並下載
        const response = await fetch(dataUrl);
        const blob = await response.blob();
        downloadBlob(blob, `${filename}.png`);

        console.log("匯出服務：React Flow 圖表已匯出為 PNG");
    } catch (error) {
        console.error("匯出服務：匯出 React Flow 失敗", error);
        // 如果 html-to-image 不可用，提供替代方案
        alert('匯出圖片失敗。請嘗試使用瀏覽器的截圖功能。');
        throw error;
    }
};

/**
 * 下載 Blob 為檔案
 * @param {Blob} blob - 要下載的 Blob
 * @param {string} filename - 檔案名稱
 */
const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

/**
 * 匯出 Mermaid 圖表為 SVG
 * @param {HTMLElement} container - 包含 Mermaid 圖表的容器
 * @param {string} filename - 檔案名稱
 */
export const exportMermaidAsSvg = (container, filename = 'mermaid-diagram') => {
    const svgElement = container.querySelector('svg');
    if (!svgElement) {
        console.error("匯出服務：找不到 SVG 元素");
        alert('找不到可匯出的圖表');
        return;
    }

    const serializer = new XMLSerializer();
    let svgString = serializer.serializeToString(svgElement);

    // 確保有正確的 XML 宣告
    if (!svgString.startsWith('<?xml')) {
        svgString = '<?xml version="1.0" encoding="UTF-8"?>\n' + svgString;
    }

    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    downloadBlob(blob, `${filename}.svg`);
    console.log("匯出服務：Mermaid 圖表已匯出為 SVG");
};

/**
 * 匯出 Mermaid 圖表為 PNG
 * @param {HTMLElement} container - 包含 Mermaid 圖表的容器
 * @param {string} filename - 檔案名稱
 */
export const exportMermaidAsPng = async (container, filename = 'mermaid-diagram') => {
    const svgElement = container.querySelector('svg');
    if (!svgElement) {
        console.error("匯出服務：找不到 SVG 元素");
        alert('找不到可匯出的圖表');
        return;
    }

    await exportSvgAsPng(svgElement, filename);
};

/**
 * 建立 GIF 編碼器
 * @param {number} width - 寬度
 * @param {number} height - 高度
 * @returns {GIF} GIF 編碼器實例
 */
const createGifEncoder = (width, height) => {
    return new GIF({
        workers: 2,
        quality: 10,
        width,
        height,
        workerScript: 'https://cdn.jsdelivr.net/npm/gif.js@0.2.0/dist/gif.worker.js'
    });
};

/**
 * 將 SVG 轉換為 Canvas
 * @param {SVGElement} svgElement - SVG 元素
 * @param {number} scale - 縮放比例
 * @returns {Promise<HTMLCanvasElement>} Canvas 元素
 */
const svgToCanvas = async (svgElement, scale = 1) => {
    return new Promise((resolve, reject) => {
        const bbox = svgElement.getBBox ? svgElement.getBBox() : { width: 800, height: 600 };
        const width = svgElement.clientWidth || bbox.width || 800;
        const height = svgElement.clientHeight || bbox.height || 600;

        const clonedSvg = svgElement.cloneNode(true);
        clonedSvg.setAttribute('width', width);
        clonedSvg.setAttribute('height', height);

        const serializer = new XMLSerializer();
        let svgString = serializer.serializeToString(clonedSvg);

        if (!svgString.includes('xmlns')) {
            svgString = svgString.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
        }

        const img = new Image();
        const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);

        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = width * scale;
            canvas.height = height * scale;

            const ctx = canvas.getContext('2d');
            ctx.scale(scale, scale);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0);

            URL.revokeObjectURL(url);
            resolve(canvas);
        };

        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('無法載入 SVG'));
        };

        img.src = url;
    });
};

/**
 * 匯出 Mermaid 圖表為 GIF 動畫
 * @param {HTMLElement} container - 包含 Mermaid 圖表的容器
 * @param {string} filename - 檔案名稱
 * @param {Function} onProgress - 進度回呼函數
 */
export const exportMermaidAsGif = async (container, filename = 'mermaid-diagram', onProgress = null) => {
    const svgElement = container.querySelector('svg');
    if (!svgElement) {
        console.error("匯出服務：找不到 SVG 元素");
        alert('找不到可匯出的圖表');
        return;
    }

    try {
        if (onProgress) onProgress(0, '準備匯出 GIF...');

        const scale = 1.5;
        const baseCanvas = await svgToCanvas(svgElement, scale);
        const width = baseCanvas.width;
        const height = baseCanvas.height;

        const gif = createGifEncoder(width, height);

        // 取得所有節點和邊
        const nodes = svgElement.querySelectorAll('.node, .nodeLabel, g[class*="node"]');
        const edges = svgElement.querySelectorAll('.edgePath, .edgeLabel, path[class*="edge"]');
        const totalFrames = Math.max(nodes.length, 1) + 2;

        // 第一幀：完整圖表
        if (onProgress) onProgress(10, '建立動畫幀...');
        gif.addFrame(baseCanvas, { delay: 500, copy: true });

        // 建立高亮動畫幀
        for (let i = 0; i < nodes.length; i++) {
            if (onProgress) {
                const progress = 10 + Math.floor((i / totalFrames) * 70);
                onProgress(progress, `處理節點 ${i + 1}/${nodes.length}...`);
            }

            // 複製 SVG 並修改樣式以高亮當前節點
            const clonedSvg = svgElement.cloneNode(true);
            const clonedNodes = clonedSvg.querySelectorAll('.node, .nodeLabel, g[class*="node"]');

            // 高亮當前節點
            clonedNodes.forEach((node, index) => {
                if (index === i) {
                    // 高亮效果
                    const rect = node.querySelector('rect, circle, ellipse, polygon');
                    if (rect) {
                        rect.setAttribute('stroke', '#3b82f6');
                        rect.setAttribute('stroke-width', '3');
                        rect.setAttribute('filter', 'drop-shadow(0 0 8px #3b82f6)');
                    }
                } else {
                    // 稍微淡化其他節點
                    node.setAttribute('opacity', '0.6');
                }
            });

            // 轉換為 Canvas 並添加到 GIF
            const frameCanvas = await svgToCanvasFromClone(clonedSvg, width, height, scale);
            gif.addFrame(frameCanvas, { delay: 300, copy: true });
        }

        // 最後一幀：完整圖表（較長顯示時間）
        gif.addFrame(baseCanvas, { delay: 1000, copy: true });

        if (onProgress) onProgress(85, '編碼 GIF...');

        // 渲染 GIF
        return new Promise((resolve, reject) => {
            gif.on('finished', (blob) => {
                downloadBlob(blob, `${filename}.gif`);
                console.log("匯出服務：Mermaid 圖表已匯出為 GIF");
                if (onProgress) onProgress(100, '完成！');
                resolve();
            });

            gif.on('progress', (p) => {
                if (onProgress) {
                    const progress = 85 + Math.floor(p * 15);
                    onProgress(progress, '編碼 GIF...');
                }
            });

            gif.render();
        });

    } catch (error) {
        console.error("匯出服務：匯出 GIF 失敗", error);
        alert('匯出 GIF 失敗：' + error.message);
        throw error;
    }
};

/**
 * 從複製的 SVG 建立 Canvas
 */
const svgToCanvasFromClone = async (clonedSvg, width, height, scale) => {
    return new Promise((resolve, reject) => {
        const serializer = new XMLSerializer();
        let svgString = serializer.serializeToString(clonedSvg);

        if (!svgString.includes('xmlns')) {
            svgString = svgString.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
        }

        const img = new Image();
        const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);

        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width / scale, height / scale, 0, 0, width, height);

            URL.revokeObjectURL(url);
            resolve(canvas);
        };

        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('無法載入 SVG'));
        };

        img.src = url;
    });
};

/**
 * 匯出 React Flow 圖表為 GIF 動畫
 * @param {HTMLElement} reactFlowWrapper - React Flow 容器元素
 * @param {string} filename - 檔案名稱
 * @param {Function} onProgress - 進度回呼函數
 */
export const exportReactFlowAsGif = async (reactFlowWrapper, filename = 'flow-diagram', onProgress = null) => {
    try {
        const viewport = reactFlowWrapper.querySelector('.react-flow__viewport');
        if (!viewport) {
            throw new Error('找不到 React Flow 視口');
        }

        if (onProgress) onProgress(0, '準備匯出 GIF...');

        const { toPng } = await import('html-to-image');

        // 取得視口尺寸
        const rect = viewport.getBoundingClientRect();
        const width = Math.ceil(rect.width);
        const height = Math.ceil(rect.height);

        const gif = createGifEncoder(width, height);
        const frameCount = 10; // 捕捉 10 幀以顯示動畫效果

        if (onProgress) onProgress(10, '捕捉動畫幀...');

        for (let i = 0; i < frameCount; i++) {
            const progress = 10 + Math.floor((i / frameCount) * 70);
            if (onProgress) onProgress(progress, `捕捉幀 ${i + 1}/${frameCount}...`);

            const dataUrl = await toPng(viewport, {
                backgroundColor: '#ffffff',
                pixelRatio: 1.5,
            });

            // 將 dataUrl 轉換為 Image 然後繪製到 Canvas
            const img = await loadImage(dataUrl);
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);

            gif.addFrame(canvas, { delay: 200, copy: true });

            // 等待一小段時間以捕捉動畫的不同狀態
            await new Promise(resolve => setTimeout(resolve, 100));
        }

        if (onProgress) onProgress(85, '編碼 GIF...');

        return new Promise((resolve, reject) => {
            gif.on('finished', (blob) => {
                downloadBlob(blob, `${filename}.gif`);
                console.log("匯出服務：React Flow 圖表已匯出為 GIF");
                if (onProgress) onProgress(100, '完成！');
                resolve();
            });

            gif.on('progress', (p) => {
                if (onProgress) {
                    const progress = 85 + Math.floor(p * 15);
                    onProgress(progress, '編碼 GIF...');
                }
            });

            gif.render();
        });

    } catch (error) {
        console.error("匯出服務：匯出 GIF 失敗", error);
        alert('匯出 GIF 失敗：' + error.message);
        throw error;
    }
};

/**
 * 載入圖片
 */
const loadImage = (src) => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });
};
