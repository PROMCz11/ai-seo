import { SECRET_PERPLEXITY_API_KEY } from "$env/static/private";
import { failedRequest, successfullRequest } from "$lib/utils/requestFormatter";
import { json } from "@sveltejs/kit";

export const POST = async ({ request }) => {
    const { query, max_results } = await request.json();

    if (!query) {
        return json(failedRequest('query is required'));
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
            return json(failedRequest('Perplexity request failed: ' + text));
        }

        const data = await res.json();

        // Extract URLs
        const urls = Array.isArray(data.results)
            ? data.results.map(r => r.url).filter(Boolean)
            : [];

        return json(successfullRequest({ urls, results: data.results, model: 'perplexity' }));
    } catch (err) {
        return json(failedRequest(err.message));
    }
};
