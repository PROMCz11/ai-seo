import { json } from "@sveltejs/kit";
import { supabase } from "$lib/supabaseClient";
import { successfullRequest, failedRequest } from "$lib/utils/requestFormatter";

export const GET = async ({ params }) => {
    const batchID = Number(params.id);

    if (!batchID) {
        return json(failedRequest("Invalid batch ID"));
    }

    try {
        const { data, error } = await supabase.rpc('aiseo_top_urls', {
            input_batch_id: batchID
        });

        if (error) throw error;

        return json(successfullRequest(data));
    } catch (err) {
        return json(failedRequest(err.message));
    }
};
