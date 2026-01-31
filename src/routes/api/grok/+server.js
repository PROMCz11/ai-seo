import { SECRET_GROK_API_KEY } from "$env/static/private";

export const POST = async ({ request }) => {
    const { query } = await request.json();

    if (!query) {
        return new Response(
            JSON.stringify({ error: "query is required" }),
            { status: 400 }
        );
    }

    const res = await fetch("https://api.x.ai/v1/responses", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${SECRET_GROK_API_KEY}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            model: "grok-4-1-fast-reasoning",
            input: query,
            tools: [{ type: "web_search" }],
            tool_choice: "auto"
        })
    });

    if (!res.ok) {
        const text = await res.text();
        return new Response(
            JSON.stringify({ error: "Grok request failed", details: text }),
            { status: res.status }
        );
    }

    const response = await res.json();

    let urls = [];
    let searchQueries = [];

    const searchCalls = response.output.filter(
        o => o.type === "web_search_call"
    );

    // ---- SEARCH QUERIES ----
    searchQueries = searchCalls
        .filter(c => c.action?.type === "search")
        .map(c => c.action.query);

    // ---- URLS FROM open_page ----
    urls = searchCalls
        .filter(c => c.action?.type === "open_page")
        .map(c => c.action.url);

    // ---- URLS FROM CITATIONS ----
    const message = response.output.find(o => o.type === "message");

    if (message) {
        message.content
            .filter(c => c.type === "output_text")
            .forEach(c => {
                c.annotations?.forEach(a => {
                    if (a.type === "url_citation" && a.url) {
                        urls.push(a.url);
                    }
                });
            });
    }

    // ---- DEDUPE ----
    urls = [...new Set(urls)];
    searchQueries = [...new Set(searchQueries)];

    return new Response(
        JSON.stringify({
            urls,
            searchQueries,
            response
        }),
        {
            headers: { "Content-Type": "application/json" }
        }
    );
};