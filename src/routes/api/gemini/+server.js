import { SECRET_GEMINI_API_KEY } from "$env/static/private";

export const POST = async ({ request }) => {
    const { query } = await request.json();

    if (!query) {
        return new Response(
            JSON.stringify({ error: "query is required" }),
            { status: 400 }
        );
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
                        parts: [{ text: query }]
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
        return new Response(
            JSON.stringify({
                error: "Gemini request failed",
                details: text
            }),
            { status: res.status }
        );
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

    return new Response(
        JSON.stringify({
            urls: [...new Set(urls)],
            searchQueries: [...new Set(searchQueries)],
            raw: data
        }),
        {
            headers: { "Content-Type": "application/json" }
        }
    );
};
