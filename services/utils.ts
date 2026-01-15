import * as pdfjsLib from 'pdfjs-dist';

// Set worker source using a CDN for simplicity in dev/production without complex copy targets
// Using unpkg or cdnjs is standard for pdfjs-dist in Vite if not copying worker manually
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

export const extractTextFromPDF = async (file: File): Promise<string> => {
  console.log(`[PDF.js] Starting extraction for ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`);

  try {
    const arrayBuffer = await file.arrayBuffer();
    console.log(`[PDF.js] File loaded into memory`);

    const pdf = await pdfjsLib.getDocument({
      data: arrayBuffer,
      // Increase worker tolerances for large files
      useWorkerFetch: false,
      isEvalSupported: false,
      useSystemFonts: true
    }).promise;

    console.log(`[PDF.js] PDF parsed successfully, ${pdf.numPages} pages`);
    let fullText = '';
    let successfulPages = 0;

    // Process pages in chunks to avoid memory issues
    const CHUNK_SIZE = 5;
    for (let i = 1; i <= pdf.numPages; i += CHUNK_SIZE) {
      const endPage = Math.min(i + CHUNK_SIZE - 1, pdf.numPages);
      console.log(`[PDF.js] Processing pages ${i}-${endPage}...`);

      for (let pageNum = i; pageNum <= endPage; pageNum++) {
        try {
          const page = await pdf.getPage(pageNum);
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .map((item: any) => item.str)
            .join(' ');
          fullText += `\n--- Page ${pageNum} ---\n${pageText}`;
          successfulPages++;

          // Cleanup to free memory
          page.cleanup();
        } catch (pageError) {
          console.warn(`[PDF.js] Failed to extract page ${pageNum}:`, pageError);
          fullText += `\n--- Page ${pageNum} ---\n[Extraction failed for this page]\n`;
        }
      }
    }

    console.log(`[PDF.js] COMPLETE: Extracted ${successfulPages}/${pdf.numPages} pages, ${fullText.length} characters`);
    return fullText;
  } catch (error) {
    console.error("[PDF.js] Critical error:", error);
    return `[PDF extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}]`;
  }
};

/**
 * Visual Firewall to remove <think> blocks from model output.
 */
export const cleanModelOutput = (text: string): string => {
  return text.replace(/<think>.*?<\/think>/gs, '').trim();
};

/**
 * Parses LaTeX-like content for previewing.
 */
export const formatLatexForUI = (text: string): string => {
  return text.replace(/\\section\{(.*?)\}/g, '### $1')
    .replace(/\\subsection\{(.*?)\}/g, '#### $1')
    .replace(/\\textbf\{(.*?)\}/g, '**$1**')
    .replace(/\\textit\{(.*?)\}/g, '*$1*');
};
