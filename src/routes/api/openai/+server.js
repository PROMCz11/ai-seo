import OpenAI from "openai";
import { SECRET_OPENAI_API_KEY } from "$env/static/private";

export const POST = async ({ request }) => {
    const { query } = await request.json();

    if (!query) {
        return new Response(
            JSON.stringify({ error: "query is required" }),
            { status: 400 }
        );
    }

    const client = new OpenAI({
        apiKey: SECRET_OPENAI_API_KEY
    });

    const response = await client.responses.create({
        model: "gpt-5-mini",
        input: query,
        tools: [{ type: "web_search" }],
        tool_choice: "auto"
    });

    let urls = [];
    let searchQueries = [];

    const searchCalls = response.output.filter(o => o.type === 'web_search_call');

    searchQueries = searchCalls.filter(c => {
        return c.action?.type === 'search'
    })?.map(c => c.action.queries);

    urls = searchCalls.filter(c => {
        return c.action?.type === 'open_page'
    })?.map(c => c.url);

    const message = response.output.find(o => o.type === 'message');

    if (message) {
        message.content.filter(c => c.type === 'output_text').forEach(c => {
            if (c.annotations?.length) {
                c.annotations.forEach(a => {
                    if (a.type === 'url_citation') {
                        urls.push(a.url);
                    }
                })
            }
        })
    }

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
