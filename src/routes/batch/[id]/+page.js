export const load = async ({ fetch, params }) => {
    const res = await fetch(`/api/batch/${params.id}/top-urls`);
    const json = await res.json();

    return {
        top: json.data || []
    };
};
