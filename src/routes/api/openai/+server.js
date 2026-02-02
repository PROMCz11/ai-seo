import OpenAI from "openai";
import { SECRET_OPENAI_API_KEY } from "$env/static/private";
import { json } from "@sveltejs/kit";
import { failedRequest, successfullRequest } from "$lib/utils/requestFormatter";

export const POST = async ({ request }) => {
    const { query } = await request.json();

    if (!query) {
        return json(failedRequest('query is required'));
    }

    const client = new OpenAI({
        apiKey: SECRET_OPENAI_API_KEY
    });

    const response = await client.responses.create({
        model: "gpt-5-mini",
        input: `Return only URLs & search queries relevant to: ${query}`,
        tools: [{ type: "web_search", search_context_size: "low" }],
        tool_choice: "auto",
        max_output_tokens: 512,
        reasoning: {
            effort: 'low'
        },
        include: ["web_search_call.action.sources"]
    });

    let urls = [];
    let searchQueries = [];

    const searchCalls = response.output.filter(o => o.type === 'web_search_call');

    searchQueries = searchCalls
        .filter(c => c.action?.type === 'search')
        .flatMap(c => c.action?.queries || []);

    urls = searchCalls
        .flatMap(c => c.action?.sources || [])
        .filter(s => s.type === 'url' && s.url)
        .map(s => s.url);

    const message = response.output.find(o => o.type === 'message');

    if (message) {
        message.content
            .filter(c => c.type === 'output_text')
            .forEach(c => {
                if (c.annotations?.length) {
                    c.annotations.forEach(a => {
                        if (a.type === 'url_citation' && a.url) {
                            urls.push(a.url);
                        }
                    });
                }
            });
    }

    urls = [...new Set(urls)];
    searchQueries = [...new Set(searchQueries)];

    return json(successfullRequest({
        urls,
        searchQueries,
        raw: response,
        model: 'openai'
    }));
};