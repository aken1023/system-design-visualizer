import { GoogleGenerativeAI } from '@google/generative-ai';
import { MarkerType } from 'reactflow';

// 語言名稱對照表
const LANGUAGE_NAMES = {
    'zh-TW': '繁體中文',
    'zh-CN': '简体中文',
    'en': 'English',
    'ja': '日本語',
    'ko': '한국어',
};

/**
 * Analyzes an image using AI (OpenAI or Gemini) to generate a Mermaid diagram.
 * @param {File} imageFile
 * @param {string} language - Language code for diagram labels (e.g., 'zh-TW', 'en')
 * @returns {Promise<string>} Mermaid diagram string
 */
export const generateMermaidFromImage = async (imageFile, language = 'zh-TW') => {
    const defaultModel = import.meta.env.VITE_DEFAULT_MODEL || 'gpt';
    const openaiKey = import.meta.env.VITE_OPENAI_API_KEY;
    const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;

    if (defaultModel === 'gemini' && geminiKey) {
        console.log("分析服務：使用 Gemini API 產生 Mermaid");
        return generateMermaidWithGemini(imageFile, geminiKey, language);
    } else if (defaultModel === 'gpt' && openaiKey) {
        console.log("分析服務：使用 OpenAI API 產生 Mermaid");
        return generateMermaidWithOpenAI(imageFile, openaiKey, language);
    } else {
        console.log("分析服務：找不到 API 金鑰，使用模擬資料");
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(getMockMermaid(language));
            }, 1500);
        });
    }
};

/**
 * 從文字描述產生 Mermaid 圖表
 * @param {string} description - 系統架構的文字描述
 * @param {string} language - Language code for diagram labels (e.g., 'zh-TW', 'en')
 * @returns {Promise<string>} Mermaid 圖表字串
 */
export const generateMermaidFromText = async (description, language = 'zh-TW') => {
    const defaultModel = import.meta.env.VITE_DEFAULT_MODEL || 'gpt';
    const openaiKey = import.meta.env.VITE_OPENAI_API_KEY;
    const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;

    if (defaultModel === 'gemini' && geminiKey) {
        console.log("分析服務：使用 Gemini API 從文字產生 Mermaid");
        return generateMermaidFromTextWithGemini(description, geminiKey, language);
    } else if (defaultModel === 'gpt' && openaiKey) {
        console.log("分析服務：使用 OpenAI API 從文字產生 Mermaid");
        return generateMermaidFromTextWithOpenAI(description, openaiKey, language);
    } else {
        console.log("分析服務：找不到 API 金鑰，使用模擬資料");
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(getMockMermaid(language));
            }, 1500);
        });
    }
};

/**
 * Converts a Mermaid diagram string to React Flow nodes and edges.
 * @param {string} mermaidCode
 * @returns {Promise<{nodes: Array, edges: Array}>}
 */
export const convertMermaidToFlow = async (mermaidCode) => {
    const defaultModel = import.meta.env.VITE_DEFAULT_MODEL || 'gpt';
    const openaiKey = import.meta.env.VITE_OPENAI_API_KEY;
    const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;

    if (defaultModel === 'gemini' && geminiKey) {
        console.log("分析服務：使用 Gemini API 轉換 Flow");
        return convertToFlowWithGemini(mermaidCode, geminiKey);
    } else if (defaultModel === 'gpt' && openaiKey) {
        console.log("分析服務：使用 OpenAI API 轉換 Flow");
        return convertToFlowWithOpenAI(mermaidCode, openaiKey);
    } else {
        console.log("分析服務：找不到 API 金鑰，使用模擬資料");
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(getMockGraph());
            }, 1500);
        });
    }
};

const generateMermaidWithOpenAI = async (file, apiKey, language = 'zh-TW') => {
    try {
        const base64Image = await toBase64(file);
        const langName = LANGUAGE_NAMES[language] || LANGUAGE_NAMES['zh-TW'];

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "gpt-4o",
                messages: [
                    {
                        role: "system",
                        content: `You are a system architecture expert. Analyze the provided system design diagram image and convert it into a Mermaid JS diagram.

            Return ONLY the Mermaid code string. Do not include markdown code blocks (like \`\`\`mermaid).

            Rules:
            1. Use 'graph TD' or 'graph LR' based on the layout.
            2. Use appropriate shapes for components (cylinder for databases, rect for servers, etc).
            3. Ensure directionality of arrows matches the image.
            4. IMPORTANT: All labels and text in the diagram MUST be in ${langName}.`
                    },
                    {
                        role: "user",
                        content: [
                            { type: "text", text: `Convert this system design to Mermaid. Use ${langName} for all labels.` },
                            { type: "image_url", image_url: { url: base64Image } }
                        ]
                    }
                ],
                max_tokens: 4000
            })
        });

        const data = await response.json();

        if (data.error) {
            throw new Error(data.error.message);
        }

        let content = data.choices[0].message.content;
        // 清除 markdown 程式碼區塊
        content = content.replace(/^```mermaid\n/, '').replace(/^```\n/, '').replace(/```$/, '');
        return content.trim();

    } catch (error) {
        console.error("OpenAI API 錯誤：", error);
        alert("AI 分析圖片失敗，使用模擬資料。錯誤：" + error.message);
        return getMockMermaid(language);
    }
};

const convertToFlowWithOpenAI = async (mermaidCode, apiKey) => {
    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "gpt-4o",
                messages: [
                    {
                        role: "system",
                        content: `You are a system architecture expert. Convert the provided Mermaid diagram code into a structured graph format for React Flow.
            
            Return ONLY a valid JSON object (no markdown formatting) with this structure:
            {
              "nodes": [
                { 
                  "id": "string", 
                  "type": "one of: clientNode, serverNode, databaseNode, loadBalancerNode, cacheNode", 
                  "position": { "x": number, "y": number }, 
                  "data": { 
                    "label": "string", 
                    "description": "brief description of role inferred from context", 
                    "tech": "inferred technologies" 
                  } 
                }
              ],
              "edges": [
                { "id": "string", "source": "nodeId", "target": "nodeId", "animated": true, "label": "optional connection label" }
              ]
            }
            
            Rules:
            1. Map Mermaid shapes/names to the most appropriate node type.
            2. Space out the position coordinates (x, y) so the graph is readable.
            3. Ensure all source and target IDs in edges exist in the nodes array.`
                    },
                    {
                        role: "user",
                        content: `Convert this Mermaid code to React Flow JSON:\n\n${mermaidCode}`
                    }
                ],
                max_tokens: 4000,
                response_format: { type: "json_object" }
            })
        });

        const data = await response.json();
        console.log("OpenAI Flow 轉換回應：", data);

        if (data.error) {
            throw new Error(data.error.message);
        }

        if (!data.choices || !data.choices[0] || !data.choices[0].message) {
            throw new Error("API 回應格式無效");
        }

        const content = data.choices[0].message.content;
        console.log("OpenAI Flow 內容：", content);

        const result = JSON.parse(content);

        // 確保 nodes 有正確的 data.tech 欄位
        if (result.nodes) {
            result.nodes = result.nodes.map(node => ({
                ...node,
                data: {
                    ...node.data,
                    tech: node.data.tech || "未指定",
                    description: node.data.description || "系統元件"
                }
            }));
        }

        return result;

    } catch (error) {
        console.error("OpenAI API 錯誤：", error);
        alert("Mermaid 轉換為 Flow 失敗，使用模擬資料。錯誤：" + error.message);
        return getMockGraph();
    }
};

const generateMermaidWithGemini = async (file, apiKey, language = 'zh-TW') => {
    try {
        console.log("初始化 Gemini API，金鑰：", apiKey ? "已設定" : "未設定");
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
        const langName = LANGUAGE_NAMES[language] || LANGUAGE_NAMES['zh-TW'];

        // 將檔案轉換為 base64
        const base64Data = await toBase64(file);
        // 移除 data URL 前綴，只保留 base64 字串
        const base64Image = base64Data.split(',')[1];
        const mimeType = file.type;

        console.log("正在發送請求至 Gemini API...");
        console.log("檔案類型：", mimeType);

        const prompt = `You are a system architecture expert. Analyze the provided system design diagram image and convert it into a Mermaid JS diagram.
Return ONLY the Mermaid code string. Do not include markdown code blocks (like \`\`\`mermaid).
Rules:
1. Use 'graph TD' or 'graph LR' based on the layout.
2. Use appropriate shapes for components (cylinder for databases, rect for servers, etc).
3. Ensure directionality of arrows matches the image.
4. IMPORTANT: All labels and text in the diagram MUST be in ${langName}.
Convert this system design to Mermaid. Use ${langName} for all labels.`;

        const result = await model.generateContent([
            {
                inlineData: {
                    data: base64Image,
                    mimeType: mimeType
                }
            },
            { text: prompt }
        ]);

        const response = result.response;
        let content = response.text();

        console.log("已收到 Gemini API 回應");

        // 清除 markdown 程式碼區塊
        content = content.replace(/^```mermaid\n/, '').replace(/^```\n/, '').replace(/```$/m, '');
        return content.trim();

    } catch (error) {
        console.error("Gemini API 錯誤詳情：", error);
        console.error("錯誤訊息：", error.message);
        console.error("錯誤堆疊：", error.stack);

        const errorMsg = `AI 分析圖片失敗：${error.message || '未知錯誤'}，使用模擬資料。`;
        alert(errorMsg);
        return getMockMermaid(language);
    }
};

const convertToFlowWithGemini = async (mermaidCode, apiKey) => {
    try {
        console.log("初始化 Gemini API 進行 Flow 轉換");
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ 
            model: "gemini-3-flash-preview",
            generationConfig: {
                responseMimeType: "application/json"
            }
        });

        const prompt = `You are a system architecture expert. Convert the provided Mermaid diagram code into a structured graph format for React Flow.
Return ONLY a valid JSON object with this structure:
{
  "nodes": [
    { 
      "id": "string", 
      "type": "one of: clientNode, serverNode, databaseNode, loadBalancerNode, cacheNode", 
      "position": { "x": number, "y": number }, 
      "data": { 
        "label": "string", 
        "description": "brief description of role inferred from context", 
        "tech": "inferred technologies" 
      } 
    }
  ],
  "edges": [
    { "id": "string", "source": "nodeId", "target": "nodeId", "animated": true, "label": "optional connection label" }
  ]
}
Rules:
1. Map Mermaid shapes/names to the most appropriate node type.
2. Space out the position coordinates (x, y) so the graph is readable.
3. Ensure all source and target IDs in edges exist in the nodes array.
Convert this Mermaid code to React Flow JSON:
${mermaidCode}`;

        console.log("正在發送 Mermaid 轉換請求至 Gemini API...");
        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();

        console.log("已收到 Gemini API 回應");
        const jsonData = JSON.parse(text);
        return jsonData;

    } catch (error) {
        console.error("Gemini API 錯誤詳情：", error);
        console.error("錯誤訊息：", error.message);
        console.error("錯誤堆疊：", error.stack);

        const errorMsg = `Mermaid 轉換為 Flow 失敗：${error.message || '未知錯誤'}，使用模擬資料。`;
        alert(errorMsg);
        return getMockGraph();
    }
};

const generateMermaidFromTextWithOpenAI = async (description, apiKey, language = 'zh-TW') => {
    try {
        const langName = LANGUAGE_NAMES[language] || LANGUAGE_NAMES['zh-TW'];

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "gpt-4o",
                messages: [
                    {
                        role: "system",
                        content: `You are a system architecture expert. Generate a Mermaid JS flowchart based on the user's system description.

Return ONLY the Mermaid code string. Do not include markdown code blocks (like \`\`\`mermaid).

Rules:
1. Use 'graph TD' (top-down) or 'graph LR' (left-right) based on the architecture characteristics.
2. Use appropriate shapes for components (cylinder for databases, rect for servers, etc).
3. IMPORTANT: All labels and text in the diagram MUST be in ${langName}.
4. Ensure arrow directions match data flow.
5. Add labels to important connections.`
                    },
                    {
                        role: "user",
                        content: `Please generate a system architecture diagram based on the following description. Use ${langName} for all labels:\n\n${description}`
                    }
                ],
                max_tokens: 4000
            })
        });

        const data = await response.json();

        if (data.error) {
            throw new Error(data.error.message);
        }

        let content = data.choices[0].message.content;
        // 清除 markdown 程式碼區塊
        content = content.replace(/^```mermaid\n/, '').replace(/^```\n/, '').replace(/```$/, '');
        return content.trim();

    } catch (error) {
        console.error("OpenAI API 錯誤：", error);
        alert("AI 從文字產生圖表失敗，使用模擬資料。錯誤：" + error.message);
        return getMockMermaid(language);
    }
};

const generateMermaidFromTextWithGemini = async (description, apiKey, language = 'zh-TW') => {
    try {
        console.log("初始化 Gemini API 從文字產生 Mermaid");
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
        const langName = LANGUAGE_NAMES[language] || LANGUAGE_NAMES['zh-TW'];

        const prompt = `You are a system architecture expert. Generate a Mermaid JS flowchart based on the user's system description.

Return ONLY the Mermaid code string. Do not include markdown code blocks (like \`\`\`mermaid).

Rules:
1. Use 'graph TD' (top-down) or 'graph LR' (left-right) based on the architecture characteristics.
2. Use appropriate shapes for components (cylinder for databases, rect for servers, etc).
3. IMPORTANT: All labels and text in the diagram MUST be in ${langName}.
4. Ensure arrow directions match data flow.
5. Add labels to important connections.

Please generate a system architecture diagram based on the following description. Use ${langName} for all labels:

${description}`;

        console.log("正在發送文字描述至 Gemini API...");
        const result = await model.generateContent(prompt);
        const response = result.response;
        let content = response.text();

        console.log("已收到 Gemini API 回應");

        // 清除 markdown 程式碼區塊
        content = content.replace(/^```mermaid\n/, '').replace(/^```\n/, '').replace(/```$/m, '');
        return content.trim();

    } catch (error) {
        console.error("Gemini API 錯誤詳情：", error);
        console.error("錯誤訊息：", error.message);

        const errorMsg = `AI 從文字產生圖表失敗：${error.message || '未知錯誤'}，使用模擬資料。`;
        alert(errorMsg);
        return getMockMermaid(language);
    }
};

const toBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
});

const getMockMermaid = (language = 'zh-TW') => {
    const mockData = {
        'zh-TW': `graph TD
    Client[用戶端 / 瀏覽器] -->|HTTPS| LB[負載平衡器]
    LB --> Web1[網頁伺服器 1]
    LB --> Web2[網頁伺服器 2]
    Web1 --> DB[(主要資料庫)]
    Web2 --> DB
    Web1 -.-> Cache[(Redis 快取)]`,
        'zh-CN': `graph TD
    Client[客户端 / 浏览器] -->|HTTPS| LB[负载均衡器]
    LB --> Web1[Web服务器 1]
    LB --> Web2[Web服务器 2]
    Web1 --> DB[(主数据库)]
    Web2 --> DB
    Web1 -.-> Cache[(Redis 缓存)]`,
        'en': `graph TD
    Client[Client / Browser] -->|HTTPS| LB[Load Balancer]
    LB --> Web1[Web Server 1]
    LB --> Web2[Web Server 2]
    Web1 --> DB[(Primary Database)]
    Web2 --> DB
    Web1 -.-> Cache[(Redis Cache)]`,
        'ja': `graph TD
    Client[クライアント / ブラウザ] -->|HTTPS| LB[ロードバランサー]
    LB --> Web1[Webサーバー 1]
    LB --> Web2[Webサーバー 2]
    Web1 --> DB[(メインデータベース)]
    Web2 --> DB
    Web1 -.-> Cache[(Redisキャッシュ)]`,
        'ko': `graph TD
    Client[클라이언트 / 브라우저] -->|HTTPS| LB[로드 밸런서]
    LB --> Web1[웹 서버 1]
    LB --> Web2[웹 서버 2]
    Web1 --> DB[(주 데이터베이스)]
    Web2 --> DB
    Web1 -.-> Cache[(Redis 캐시)]`,
    };
    return mockData[language] || mockData['zh-TW'];
};

const getMockGraph = () => {
    // 這是一個硬編碼的標準三層架構，用於展示目的
    const nodes = [
        {
            id: 'client',
            type: 'clientNode',
            position: { x: 250, y: 0 },
            data: {
                label: '用戶端 / 瀏覽器',
                description: '在瀏覽器中執行的使用者介面，向負載平衡器發送請求。',
                tech: 'React, 行動應用程式'
            },
        },
        {
            id: 'lb',
            type: 'loadBalancerNode',
            position: { x: 250, y: 150 },
            data: {
                label: '負載平衡器',
                description: '將進入的網路流量分配到多個伺服器，以確保可靠性和效能。',
                tech: 'NGINX, AWS ALB'
            },
        },
        {
            id: 'web-server-1',
            type: 'serverNode',
            position: { x: 100, y: 300 },
            data: {
                label: '網頁伺服器 1',
                description: '處理應用程式邏輯並處理使用者請求。',
                tech: 'Node.js, Express'
            },
        },
        {
            id: 'web-server-2',
            type: 'serverNode',
            position: { x: 400, y: 300 },
            data: {
                label: '網頁伺服器 2',
                description: '用於水平擴展和高可用性的備用伺服器。',
                tech: 'Node.js, Express'
            },
        },
        {
            id: 'db-primary',
            type: 'databaseNode',
            position: { x: 250, y: 450 },
            data: {
                label: '主要資料庫',
                description: '儲存持久化資料，處理寫入操作。',
                tech: 'PostgreSQL, MongoDB'
            },
        },
        {
            id: 'cache',
            type: 'cacheNode',
            position: { x: 50, y: 450 },
            data: {
                label: 'Redis 快取',
                description: '儲存經常存取的資料以減少資料庫負載。',
                tech: 'Redis'
            },
        },
    ];

    const edges = [
        { id: 'e1', source: 'client', target: 'lb', animated: true, label: 'HTTPS' },
        { id: 'e2', source: 'lb', target: 'web-server-1', animated: true },
        { id: 'e3', source: 'lb', target: 'web-server-2', animated: true },
        { id: 'e4', source: 'web-server-1', target: 'db-primary', animated: true },
        { id: 'e5', source: 'web-server-2', target: 'db-primary', animated: true },
        { id: 'e6', source: 'web-server-1', target: 'cache', type: 'smoothstep', style: { strokeDasharray: '5,5' } },
    ];

    return { nodes, edges };
};
