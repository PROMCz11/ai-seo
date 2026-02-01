import { json } from "@sveltejs/kit"
import { supabase } from "$lib/supabaseClient";
import { successfullRequest, failedRequest } from "$lib/utils/requestFormatter";

export const POST = async ({ request, fetch }) => {
    const { query, count, models } = await request.json();

    if (!query || count <= 0 || !models?.length) {
        return json(failedRequest('Invalid data'));
    }

    try {
        const { data: batchData, error: batchError } = await supabase
            .from('aiseo_batch')
            .insert({ query })
            .select('batchID')
            .single();

        if (batchError) {
            console.error(batchError);
            throw new Error('Failed to create batch');
        }

        const batchID = batchData.batchID;

        const getResult = async (q, model) => {
            const res = await fetch(`/api/${model}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: q })
            });

            const resJSON = await res.json();

            if (!resJSON?.status) {
                return null;
            }

            return resJSON.data;
        }

        let resultPromises = [];

        models.forEach(m => {
            for (let i = 0; i < count; i++) {
                resultPromises.push(getResult(query, m));
            }
        })

        let unfilteredResults = await Promise.all(resultPromises);

        const results = unfilteredResults.filter(r => r?.urls?.length || r?.searchQueries?.length);

        const formattedResults = results.map(r => {
            return {
                batchID,
                query,
                model: r.model,
                raw: r.raw || null,
                searchQueries: r.searchQueries || null,
                urls: r.urls || null
            }
        })

        const { error: insertError } = await supabase
            .from('aiseo_result')
            .insert(formattedResults);
        
        if (insertError) {
            console.error(insertError);
            throw new Error('Failed to insert results');
        }
        return json(successfullRequest({ batchID, results: formattedResults }));
    } catch (err) {
        return json(failedRequest(err?.message || 'Something went wrong'));
    }
}