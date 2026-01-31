import { SECRET_PERPLEXITY_API_KEY } from "$env/static/private";

export const POST = async ({ request }) => {
    const { query, max_results } = await request.json();

    if (!query) {
        return new Response(
            JSON.stringify({ error: "query is required" }),
            { status: 400 }
        );
    }

    try {
        const apiUrl = "https://api.perplexity.ai/search";
        const body = {
            query,
            max_results: max_results ?? 10
        };

        const res = await fetch(apiUrl, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${SECRET_PERPLEXITY_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(body)
        });

        if (!res.ok) {
            const text = await res.text();
            return new Response(
                JSON.stringify({ error: "Perplexity search failed", details: text }),
                { status: 500 }
            );
        }

        const data = await res.json();

        // Extract URLs
        const urls = Array.isArray(data.results)
            ? data.results.map(r => r.url).filter(Boolean)
            : [];

        return new Response(
            JSON.stringify({ urls, results: data.results }),
            { headers: { "Content-Type": "application/json" } }
        );
    } catch (err) {
        return new Response(
            JSON.stringify({ error: err.message }),
            { status: 500 }
        );
    }
};
