import { json } from "@sveltejs/kit";
import { supabase } from "$lib/supabaseClient";
import { successfullRequest, failedRequest } from "$lib/utils/requestFormatter";

export const GET = async ({ url }) => {
    const limit = Number(url.searchParams.get('limit') || 20);

    try {
        const { data, error } = await supabase
            .from('aiseo_batch')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(limit);

        if (error) throw error;

        return json(successfullRequest(data));
    } catch (err) {
        return json(failedRequest(err.message));
    }
};