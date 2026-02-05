export const load = async ({ fetch }) => {
    const res = await fetch('/api/batch/list');
    const json = await res.json();

    return {
        batches: json.data || []
    };
};
