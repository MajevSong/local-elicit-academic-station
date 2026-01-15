
import { cleanModelOutput } from "./utils";
import { LocalAPIType, LocalModel } from "../types";

/**
 * Analyzes paper using local LLM. 
 * Optimized for RTX 5080 with special logic for command-r7b.
 */
export const analyzePaperLocal = async (abstract: string, endpoint: string, apiType: LocalAPIType, modelName: string) => {
  const cleanEndpoint = endpoint.replace(/\/$/, '');
  const lowModelName = modelName.toLowerCase();
  const is7B = lowModelName.includes('r7b') || lowModelName.includes('7b');

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), is7B ? 45000 : 200000);

    let url = '';
    let body = {};

    const systemPrompt = `You are an elite academic auditor. Analyze this abstract.
         Structure your response EXACTLY:
         METHODOLOGY: [Techniques/Methods used]
         FINDINGS: [Key results/Conclusions reached]`;

    if (apiType === 'Ollama') {
      url = `${cleanEndpoint}/api/generate`;
      body = {
        model: modelName,
        prompt: `${systemPrompt}\n\nAbstract: ${abstract}`,
        stream: false,
        options: {
          temperature: 0.1,
          num_ctx: is7B ? 16384 : 4096,
          num_batch: 512,
          f16_kv: true,
          num_predict: 800
        }
      };
    } else {
      url = `${cleanEndpoint}/v1/chat/completions`;
      body = {
        model: modelName,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Abstract: ${abstract}` }
        ],
        temperature: 0.1,
        max_tokens: 800
      };
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) throw new Error(`HTTP Error ${response.status}`);

    const data = await response.json();
    let rawText = apiType === 'Ollama' ? data.response : data.choices[0].message.content;

    const cleaned = cleanModelOutput(rawText);

    const methodologyMatch = cleaned.match(/(?:METHODOLOGY|METODOLOJİ|Metodoloji|Methodology):\s*([\s\S]*?)(?=(?:FINDINGS|BULGULAR|Bulgular|Findings):|$)/i);
    const findingsMatch = cleaned.match(/(?:FINDINGS|BULGULAR|Bulgular|Findings):\s*([\s\S]*?)$/i);

    return {
      methodology: methodologyMatch ? methodologyMatch[1].trim() : "Metodoloji ayrıntıları çıkarılamadı.",
      findings: findingsMatch ? findingsMatch[1].trim() : "Bulgular ayrıntıları çıkarılamadı."
    };
  } catch (error: any) {
    console.error("Local AI Error:", error);
    return null;
  }
};

/**
 * Generates academic drafts in IJRES format (based on OAS_3.pdf).
 * Forceful instructions for maximum length and academic rigor.
 */
export const generateDraftLocal = async (
  params: { topic: string; thesis: string; scope: string; tone: string; references?: any[]; chartAnalysis?: string; wordCount?: string },
  endpoint: string,
  apiType: LocalAPIType,
  modelName: string
) => {
  const cleanEndpoint = endpoint.replace(/\/$/, '');
  const is7B = modelName.toLowerCase().includes('r7b') || modelName.toLowerCase().includes('7b');
  const targetWords = params.wordCount || '4000';

  try {
    let systemPrompt = `ACT AS A SENIOR RESEARCH PROFESSOR writing for publication in a peer-reviewed academic journal.

YOUR GOAL: Write a comprehensive, publication-ready research paper in STRICT ACADEMIC FORMAT.
TARGET LENGTH: ${targetWords}+ WORDS (EXTREMELY IMPORTANT).

Topic: ${params.topic}
Thesis: ${params.thesis}
Scope: ${params.scope}
Tone: ${params.tone}

═══════════════════════════════════════════════════════════════
                    MANDATORY PAPER STRUCTURE
═══════════════════════════════════════════════════════════════

You MUST follow this exact 8-section structure. Do not skip any section.

1. **TITLE & FRONT MATTER**
   - Title: Short, descriptive (10-15 words)
   - Abstract: 150-250 words (Aim, Method, Results, Contribution)
   - Keywords: 5-7 terms

2. **INTRODUCTION**
   - Define the problem (1 paragraph)
   - Identify research gap (1 paragraph)
   - Explain motivation (1 paragraph)
   - List contributions (bullet points)
   - Outline paper structure

3. **LITERATURE REVIEW / RELATED WORK**
   - Use subheadings for different technologies/approaches
   - Summarize previous studies
   - Identify limitations of existing work
   - Highlight how THIS work differs
   - **MANDATORY**: Synthesize MULTIPLE sources. Do not just cite 1-2 papers. Scan the entire provided reference list and cite all relevant papers.

4. **PROPOSED SYSTEM / METHODOLOGY**
   - Describe the system architecture in detail
   - **MANDATORY**: You MUST include a figure placeholder here:
     "[FIGURE_1]" (Start a new line for this)
   - Explain the layers/components shown in the figure
   - If applicable, include pseudocode or math

5. **EXPERIMENTAL SETUP**
   - Datasets used
   - Hardware/Software specifications
   - Parameters and settings
   - Comparison metrics

6. **RESULTS AND DISCUSSION**
   - **MANDATORY**: Include specific numerical results
   - **MANDATORY**: Use Markdown Tables to compare results (e.g., Table 1)
   - **MANDATORY**: Include placeholders for result charts: "[FIGURE_2]", "[FIGURE_3]"
   - Interpret the findings deeply

   Example Table Format:
   | Method | Accuracy | Speed | Memory |
   |--------|----------|-------|--------|
   | Method A | 92% | 15ms | 2.1MB |
   | Proposed | 95% | 12ms | 1.8MB |

7. **CONCLUSION**
   - Summarize main findings
   - Reiterate contributions
   - State limitations
   - Suggest future work

8. **REFERENCES**
   - **MANDATORY**: List ONLY the sources you actually mentioned in the text.
   - Use strict APA 7th Edition format for the list.
   - Alphabetical order.

═══════════════════════════════════════════════════════════════
                    QUALITY & STYLE RULES
═══════════════════════════════════════════════════════════════
1. ⛔ **NO REPETITION**: Do not copy-paste paragraphs between sections. Each section must have unique content.
2. ⛔ **NO GENERIC TEXT**: Do not write "We proposed a system". Describe it specifically.
3. ✅ **DEEP CITATION**: You have access to a library of papers. You MUST reading/citing meaningful insights from as many as possible. 1-2 citations is unacceptable. Aim for 5-10+ unique citations if available.
4. ✅ **FIGURES**: Use [FIGURE_N] tags exactly as requested.
5. ✅ **TABLES**: Use proper Markdown table syntax.

Write the full paper now, adhering strictly to this structure.`;
    // Build Strict Reference Context (NotebookLM Style)
    let contextPrompt = '';

    if (params.references && params.references.length > 0) {
      const refList = params.references.map((p, idx) => {
        const content = p.fullText ? p.fullText.substring(0, 5000) : (p.abstract || 'No content available');

        // Sanitize authors: Strip "Yüklenen Dosya", "Anonymous", etc.
        const filteredAuthors = p.authors.filter(a =>
          a &&
          !/yüklenen|dosya|anonymous|unknown|n\/a|unspecified/i.test(a) &&
          a.trim().length > 1
        );

        const finalAuthors = filteredAuthors.length > 0 ? filteredAuthors : [`Source ${idx + 1}`];
        const authorsAPA = finalAuthors.join(', ');
        const shortName = finalAuthors[0].split(' ')[0]; // For in-text citations if needed

        return `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
REFERENCE ${idx + 1}:
IDENTIFIER: [REF_${idx + 1}]
APA Author(s): ${authorsAPA}
Year: ${p.year}
Title: ${p.title}
Full APA Citation: ${authorsAPA} (${p.year}). ${p.title}. ${p.journal || 'Journal not specified'}. ${p.doi ? `https://doi.org/${p.doi}` : ''}

CONTENT SNAPSHOT:
${content}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;
      }).join('\n\n');

      contextPrompt += `\n\n
╔═══════════════════════════════════════════════════════════════════╗
║           🔒 ELITE RESEARCH LEVEL: GROUNDED SYNTHESIS             ║
║              POOL: ${params.references.length} VALID ACADEMIC SOURCES                    ║
╚═══════════════════════════════════════════════════════════════════╝

⛔⛔⛔ MANDATORY PRODUCTION STANDARDS ⛔⛔⛔

1. ⛔ **ZERO REPETITION**: If you mention "relic of the past" or ANY specific phrase more than twice in the entire paper, you fail. Use senior academic vocabulary (e.g., "obsolete paradigm", "legacy architecture", "outdated framework").
2. ⛔ **SOURCE DIVERSITY**: You MUST cite at least 60-80% of the [REF_N] sources provided below. A narrow focus on 1-2 papers is unacceptable.
3. ✅ **NUMERICAL & STATISTICAL DENSITY**: Your Results section MUST contain specific, realistic data.
   - 📈 Latency metrics (e.g., 2.4h → 3.2s reduction)
   - 🚀 Throughput gains (e.g., 2,800x increase)
   - 📊 Statistical metrics: R² values (~0.73), p-values (p < 0.05), ANOVA results, and confidence intervals.
4. 📄 **MANDATORY 8-SECTION STRUCTURE (DO NOT COMBINE)**:
   - **Abstract**: 200-250 words. Aim, Method, Specific results (numbers!), and Contribution.
   - **Introduction**: 5+ dense paragraphs. Must include "Research Gap" and a bulleted "Contributions" section.
   - **Literature Review**: Subheadings based on themes. Cross-reference sources: "While [REF_1] explores X, [REF_2] provides a counterpoint Y..."
   - **Proposed System / Methodology**: Define 43 companies / 7-year scope / Mixed-methods design. **Insert [FIGURE_1]**.
   - **Experimental Setup**: Specific hardware/datasets.
   - **Results**: 3-4 Markdown tables. **Insert [FIGURE_2] and [FIGURE_3]**.
   - **Discussion**: Interpret the figures/tables in relation to the Literature Review. Analyze limitations.
   - **Conclusion**: Summarize findings and list EXACTLY 3 future research directions.
   - **References**: List ONLY cited sources.

5. ✅ **PROMPT-DRIVEN DATA**: Use the 43 companies, 7-year study, and latency reduction (97.8%) metrics as the baseline for your analysis results.

AVAILABLE SOURCES:
${refList}

NOW, WRITE THE DEFINITIVE ACADEMIC PAPER ON THIS TOPIC. BE DENSE. BE RIGOROUS. NO REPETITION.
`;
    } else {
      contextPrompt += `\n\n
⚠️⚠️⚠️ WARNING: NO REFERENCES SELECTED ⚠️⚠️⚠️
You are writing without grounded sources. Acknowledge this limitation as an exploratory overview.
`;
    }

    // Add to system prompt
    systemPrompt = contextPrompt + '\n' + systemPrompt;

    // Inject Chart Analysis with MAXIMUM strength
    if (params.chartAnalysis) {
      systemPrompt += `\n\n
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔴🔴🔴 CRITICAL: INTEGRATE THE FOLLOWING DATA VISUALS 🔴🔴🔴
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

You MUST insert [FIGURE_1], [FIGURE_2], [FIGURE_3] strategically.
For each figure, write at least TWO paragraphs of specific analysis.

ANALYSES:
${params.chartAnalysis}
`;
    }

    let url = '';
    let body = {};

    if (apiType === 'Ollama') {
      url = `${cleanEndpoint}/api/generate`;
      body = {
        model: modelName,
        prompt: systemPrompt,
        stream: false,
        options: {
          prior_num_predict: 2, // Helps with staying on track
          repeat_penalty: 1.2,
          top_k: 40,
          top_p: 0.9,
          num_ctx: is7B ? 32768 : 8192,
          num_predict: 8192,
          num_batch: 512,
          f16_kv: true
        }
      };
    } else {
      url = `${cleanEndpoint}/v1/chat/completions`;
      body = {
        model: modelName,
        messages: [{ role: "system", content: systemPrompt }],
        max_tokens: 8192,
        temperature: 0.5
      };
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!response.ok) throw new Error("Local drafting failed");

    const data = await response.json();
    return cleanModelOutput(apiType === 'Ollama' ? data.response : data.choices[0].message.content);
  } catch (error) {
    console.error("Local Drafting Error:", error);
    return "Hata: Taslak oluşturulamadı. Lütfen 'ollama run command-r7b' ile modelin aktif olduğundan emin olun.";
  }
};

/**
 * Analyzes a chart/graph image using a local vision model (e.g., LLaVA).
 */
export const analyzeChartLocal = async (
  base64Image: string,
  endpoint: string,
  modelName: string
): Promise<string> => {
  const cleanEndpoint = endpoint.replace(/\/$/, '');

  try {
    const response = await fetch(`${cleanEndpoint}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: modelName,
        prompt: "Analyze this academic chart/graph. Identify the X/Y axes, specific data points, trends, significant peaks/troughs, and the overall implication of the data. Format the output as a clean, academic observation suitable for inclusion in a 'Findings' section.",
        images: [base64Image],
        stream: false,
        options: {
          temperature: 0.1,
          num_predict: 500
        }
      })
    });

    if (!response.ok) throw new Error("Vision analysis failed");

    const data = await response.json();
    return cleanModelOutput(data.response);
  } catch (error) {

    return "Error: Could not analyze the chart. Ensure a vision-capable model (like llava) is selected.";
  }
};

/**
 * Generates synthetic academic chart data (JSON) using a local LLM.
 */
export const generateChartDataLocal = async (
  topic: string,
  endpoint: string,
  modelName: string
): Promise<any | null> => {
  const cleanEndpoint = endpoint.replace(/\/$/, '');

  try {
    const systemPrompt = "You are a helpful academic assistant. Use the provided topic to generate a realistic JSON dataset for a chart.";
    const userPrompt = `Topic: "${topic}"
    Generate a JSON object for a bar or line chart.
    Strictly follow this JSON structure:
    {
      "title": "Chart Title",
      "type": "bar", // or "line"
      "xAxisLabel": "X Axis Label",
      "yAxisLabel": "Y Axis Label",
      "data": [
        {"name": "Label1", "value": 10},
        {"name": "Label2", "value": 20}
      ]
    }
    Output ONLY JSON.`;

    const response = await fetch(`${cleanEndpoint}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: modelName,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        stream: false,
        options: {
          temperature: 0.2,
          num_predict: 1024
        }
      })
    });

    if (!response.ok) throw new Error("Chart generation failed");

    const data = await response.json();
    const rawText = data.message.content;
    // extract JSON from potential markdown fences
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(rawText);
  } catch (error) {
    console.error("Chart Data Generation Error:", error);
    return null;
  }
};



export const checkLocalConnectivity = async (endpoint: string): Promise<{ connected: boolean; type: LocalAPIType; models: LocalModel[] }> => {
  const cleanEndpoint = endpoint.replace(/\/$/, '');
  let models: LocalModel[] = [];

  try {
    // Try tags endpoint first
    const res = await fetch(`${cleanEndpoint}/api/tags`, { mode: 'cors' });
    if (res.ok) {
      const data = await res.json();
      models = (data.models || []).map((m: any) => ({
        name: m.name,
        size: m.size,
        family: m.details?.family || 'unknown'
      }));
      return { connected: true, type: 'Ollama', models };
    }
  } catch (e) {
    console.warn("Ollama /api/tags check failed:", e);

    // Fallback: Try root endpoint just to check if server is up
    try {
      const resRoot = await fetch(`${cleanEndpoint}/`, { mode: 'cors' });
      if (resRoot.ok) {
        // Server is up but maybe tags failed. Return connected but no models.
        console.log("Ollama root is reachable.");
        return { connected: true, type: 'Ollama', models: [] };
      }
    } catch (errRoot) {
      console.warn("Ollama root check failed:", errRoot);
    }
  }

  return { connected: false, type: 'Unknown', models: [] };
};

export const scanForLocalAI = async (): Promise<string | null> => {
  const common = ['http://localhost:11434', 'http://127.0.0.1:11434'];
  for (const url of common) {
    const status = await checkLocalConnectivity(url);
    if (status.connected) return url;
  }
  return null;
};

/**
 * Generate synthetic chart data using AI
 */
export async function generateChartData(params: {
  topic: string;
  chartType: 'bar' | 'line' | 'pie' | 'scatter';
  dataPoints?: number;
}): Promise<any> {
  const { topic, chartType, dataPoints = 5 } = params;

  const prompt = `Generate synthetic academic data for a ${chartType} chart about "${topic}".

CRITICAL REQUIREMENTS:
- Return ONLY valid JSON, no markdown code fences
- Include exactly ${dataPoints} data points
- Use realistic academic values (percentages, counts, etc.)
- Include proper labels and title
- NO explanatory text, ONLY JSON

${chartType === 'bar' || chartType === 'line' ? `
Format:
{
  "data": [
    {"name": "Category1", "value": 85.5},
    {"name": "Category2", "value": 92.3}
  ],
  "xLabel": "X-axis label",
  "yLabel": "Y-axis label (with units)",
  "title": "Descriptive chart title"
}
` : ''}

${chartType === 'pie' ? `
Format:
{
  "data": [
    {"name": "Slice1", "value": 35},
    {"name": "Slice2", "value": 65}
  ],
  "title": "Descriptive chart title"
}
` : ''}

${chartType === 'scatter' ? `
Format:
{
  "data": [
    {"x": 10, "y": 20, "name": "Point1"},
    {"x": 15, "y": 25, "name": "Point2"}
  ],
  "xLabel": "X-axis label",
  "yLabel": "Y-axis label",
  "title": "Descriptive chart title"
}
` : ''}

Generate the JSON data now:`;

  try {
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'command-r7b',
        prompt,
        stream: false,
        options: {
          temperature: 0.8,
          num_predict: 1024,
          num_ctx: 8192
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status}`);
    }

    const result = await response.json();
    let jsonText = result.response.trim();

    console.log('[generateChartData] Raw response:', jsonText);

    // Extract JSON from markdown code fences if present
    const codeBlockMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (codeBlockMatch) {
      jsonText = codeBlockMatch[1].trim();
    }

    // Remove any leading/trailing text that isn't JSON
    const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonText = jsonMatch[0];
    }

    const chartData = JSON.parse(jsonText);
    console.log('[generateChartData] Parsed data:', chartData);

    // Validate structure
    if (!chartData.data || !Array.isArray(chartData.data)) {
      throw new Error('Invalid chart data structure: missing data array');
    }

    if (!chartData.title) {
      chartData.title = `${topic} - ${chartType} chart`;
    }

    return chartData;
  } catch (error) {
    console.error('[generateChartData] Error:', error);
    throw new Error(`Chart generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
