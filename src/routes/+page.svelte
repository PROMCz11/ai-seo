<script>
    let query = $state('');

    const iterate = async () => {
        if(!query) {
            return;
        }

        const res = await fetch('/api/batch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query,
                models: ["openai", "perplexity", "grok"],
                count: 5
            })
        });

        const resJSON = await res.json();

        console.log(resJSON);
    }
</script>

<main>
    <input bind:value={query} type="text" placeholder="Query ...">
    <button onclick={iterate}>Iterate</button>
</main>

<style>
    main {
        padding: 1rem;
    }
</style>