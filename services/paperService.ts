
import { Paper } from "../types";

const OPEN_ALEX_API = "https://api.openalex.org/works";

/**
 * Strips all HTML tags and normalizes whitespace in titles.
 */
const cleanTitle = (title: string): string => {
  if (!title) return "";
  return title
    .replace(/<[^>]*>/g, '') 
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')    
    .trim();
};

/**
 * Reconstructs the abstract from OpenAlex's inverted index.
 */
function reconstructAbstract(index: any): string | null {
  if (!index || typeof index !== 'object' || Object.keys(index).length === 0) return null;
  
  try {
    const entries = Object.entries(index);
    let maxPos = 0;
    for (const posList of Object.values(index)) {
      if (Array.isArray(posList)) {
        const highestInList = Math.max(...posList);
        if (highestInList > maxPos) maxPos = highestInList;
      }
    }

    const wordsArray = new Array(maxPos + 1);
    for (const [word, positions] of entries) {
      if (Array.isArray(positions)) {
        for (const pos of positions) {
          wordsArray[pos] = word;
        }
      }
    }

    return wordsArray
      .filter(w => w !== undefined)
      .join(' ')
      .trim();
  } catch (e) {
    return null;
  }
}

/**
 * Counts words in a string accurately.
 */
const getWordCount = (text: string): number => {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
};

export const searchPapers = async (
  query: string, 
  filters: { minYear: number; maxYear: number }, 
  page: number = 1
): Promise<Paper[]> => {
  try {
    const url = new URL(OPEN_ALEX_API);
    url.searchParams.append('search', query);
    // Explicitly filter for papers with abstracts in the API call
    url.searchParams.append('filter', `publication_year:${filters.minYear}-${filters.maxYear},has_abstract:true`);
    url.searchParams.append('select', 'id,doi,display_name,authorships,publication_year,cited_by_count,abstract_inverted_index,primary_location');
    // Increased per_page to 100 because 300-word filter is very aggressive
    url.searchParams.append('per_page', '100'); 
    url.searchParams.append('page', page.toString());
    url.searchParams.append('sort', 'cited_by_count:desc');

    const response = await fetch(url.toString());
    if (!response.ok) throw new Error("Search request failed");
    
    const data = await response.json();
    if (!data.results) return [];

    return data.results
      .map((item: any) => {
        const reconstructed = reconstructAbstract(item.abstract_inverted_index);
        if (!reconstructed) return null;

        const wordCount = getWordCount(reconstructed);
        // CRITICAL REQUIREMENT: Only allow papers with abstracts >= 300 words
        if (wordCount < 300) return null;

        return {
          id: item.id,
          doi: item.doi?.replace('https://doi.org/', ''),
          title: cleanTitle(item.display_name || "Untitled Paper"),
          authors: (item.authorships || []).map((a: any) => a.author.display_name).slice(0, 3),
          year: item.publication_year,
          citations: item.cited_by_count,
          abstract: reconstructed,
          url: item.doi || item.primary_location?.landing_page_url,
          source: 'OpenAlex',
          analysisStatus: 'idle'
        } as Paper;
      })
      .filter((p): p is Paper => p !== null);

  } catch (error) {
    console.error("Paper Search Error:", error);
    return [];
  }
};
