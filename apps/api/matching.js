/**
 * Extracts and normalizes keywords from text using a simple term frequency approach
 */
function extractKeywords(text) {
    if (!text || typeof text !== 'string') return [];

    // Stop words to filter out
    const stopWords = new Set(['and', 'or', 'the', 'in', 'on', 'at', 'to', 'for', 'with', 'a', 'an', 'of']);

    // Normalize and split into words
    const words = text
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .split(/\s+/)
        .filter(w => w.length > 2 && !stopWords.has(w));

    return [...new Set(words)];
}

/**
 * Calculates a match score between a resume (JSON structured) and a job description snippet
 * using Jaccard Similarity on extracted keywords.
 * 
 * @param {Object} resumeJson - The structured resume JSON
 * @param {string} jobDescription - Target job description text
 * @returns {Object} { score: number, matchingKeywords: string[], missingKeywords: string[] }
 */
function calculateMatchScore(resumeJson, jobDescription) {
    // Combine all text from resume JSON
    const resumeText = [
        resumeJson.skills ? resumeJson.skills.join(' ') : '',
        resumeJson.experience ? resumeJson.experience.map(e => e.description || '').join(' ') : '',
        resumeJson.summary || ''
    ].join(' ');

    const resumeKeywords = new Set(extractKeywords(resumeText));
    const jdKeywords = new Set(extractKeywords(jobDescription));

    // Essential technical keywords for mocking weight (e.g., specific languages)
    const criticalTechStack = new Set(['react', 'node', 'python', 'java', 'typescript', 'aws', 'docker', 'kubernetes', 'postgres', 'sql']);

    let matchCount = 0;
    const matchingKeywords = [];
    const missingKeywords = [];

    // Evaluate overlap
    for (const keyword of jdKeywords) {
        // Only focus on strong keywords or potentially technical ones to reduce noise
        if (resumeKeywords.has(keyword)) {
            matchCount++;
            matchingKeywords.push(keyword);
        } else if (criticalTechStack.has(keyword) || keyword.length > 5) {
            missingKeywords.push(keyword);
        }
    }

    // Calculate score (0 to 100)
    const baseScore = jdKeywords.size > 0 ? (matchCount / jdKeywords.size) * 100 : 0;

    // Add a boost for having any overlap, to keep scores encouraging but realistic
    let finalScore = Math.min(100, Math.round(baseScore * 1.5 + 20));

    // Fallback if JD was empty
    if (jdKeywords.size === 0) finalScore = 50;

    return {
        score: finalScore,
        matchingKeywords: matchingKeywords.slice(0, 10), // Limit returned lists
        missingKeywords: missingKeywords.slice(0, 5)
    };
}

module.exports = {
    extractKeywords,
    calculateMatchScore
};
