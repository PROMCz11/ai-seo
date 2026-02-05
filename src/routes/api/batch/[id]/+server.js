import { json } from "@sveltejs/kit";
import { supabase } from "$lib/supabaseClient";
import { successfullRequest, failedRequest } from "$lib/utils/requestFormatter";

export const GET = async ({ params }) => {
    const batchID = Number(params.id);

    if (!batchID) {
        return json(failedRequest("Invalid batch ID"));
    }

    try {
        const { data: batch, error: batchError } = await supabase
            .from('aiseo_batch')
            .select('*')
            .eq('batchID', batchID)
            .single();

        if (batchError) throw batchError;

        const { data: results, error: resultError } = await supabase
            .from('aiseo_result')
            .select('*')
            .eq('batchID', batchID);

        if (resultError) throw resultError;

        return json(successfullRequest({ batch, results }));
    } catch (err) {
        return json(failedRequest(err.message));
    }
};
