import { SECRET_GEMINI_API_KEY } from "$env/static/private";
import { failedRequest, successfullRequest } from "$lib/utils/requestFormatter";
import { json } from "@sveltejs/kit";

export const POST = async ({ request }) => {
    const { query } = await request.json();

    if (!query) {
        return json(failedRequest('query is required'));
    }

    const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${SECRET_GEMINI_API_KEY}`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                contents: [
                    {
                        role: "user",
                        parts: [{ text: query }],
                        maxOutputTokens: 512
                    }
                ],

                // ✅ TOOLS GO HERE
                tools: [
                    {
                        google_search: {}
                    }
                ],

                // Optional but valid
                generationConfig: {
                    temperature: 0.7
                }
            })
        }
    );

    if (!res.ok) {
        const text = await res.text();
        return json(failedRequest('Gemini request failed'));
    }

    const data = await res.json();

    // -------- EXTRACT SEARCH DATA --------
    let urls = [];
    let searchQueries = [];

    for (const cand of data.candidates || []) {
        const gm = cand.groundingMetadata;

        if (!gm) continue;

        // Queries Gemini executed
        if (Array.isArray(gm.webSearchQueries)) {
            searchQueries.push(...gm.webSearchQueries);
        }

        // URLs Gemini grounded on
        if (Array.isArray(gm.groundingChunks)) {
            for (const chunk of gm.groundingChunks) {
                if (chunk?.web?.uri) {
                    urls.push(chunk.web.uri);
                }
            }
        }
    }

    return json(successfullRequest({
        urls: [...new Set(urls)],
        searchQueries: [...new Set(searchQueries)],
        raw: data,
        model: 'gemini'
    }));
};
