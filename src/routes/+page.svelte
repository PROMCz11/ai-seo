<script>
    let searchPhrase = $state('');
    let models = $state([
        { name: 'openai', active: true },
        { name: 'grok', active: false },
        { name: 'perplexity', active: false },
    ])

    let isSearching = $state(false);

    const search = async () => {
        if (isSearching) {
            return;
        }

        urlList = [];
        queryList = [];

        const modelName = models.find(m => m.active)?.name;

        if (!modelName || !searchPhrase) {
            return;
        }

        const fetchURL = `/api/${modelName}`;

        try {
            isSearching = true;

            const batchRes = await fetch(fetchURL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: searchPhrase })
            });

            if (!batchRes?.ok) {
                throw new Error('Failed to get response');
            }

            const batchJSON = await batchRes.json();

            if (batchJSON?.urls) {
                urlList = batchJSON.urls;
            }

            if (batchJSON?.searchQueries) {
                queryList = batchJSON.searchQueries;
            }
        } catch (err) {
            alert(err?.message || 'Unknown error');
        } finally {
            isSearching = false;
        }
    }

    let urlList = $state([]);
    let queryList = $state([]);
</script>

<main>
    <h3>Test 1</h3>
    <input bind:value={searchPhrase} type="text" placeholder="Enter query">
    <div class="models">
        {#each models as m}
            <button class:active={m.active} onclick={() => {
                models.forEach(m => m.active = false);
                m.active = true;
            }}>{m.name}</button>
        {/each}
    </div>
    <button onclick={search}>{isSearching ? 'Searching ...' : 'Search'}</button>
    {#if urlList?.length}
        <p>URLs</p>
        <div class="result-list">
            {#each urlList as url}
                <a href="{url}" target="_blank">{url}</a>
            {/each}
        </div>
    {/if}
    {#if queryList?.length}
        <p>Queries</p>
        <div class="result-list">
            {#each queryList as q}
                <p>{q}</p>
            {/each}
        </div>
    {/if}
</main>

<style>
    main {
        padding: 1rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
        max-width: 700px;
        margin-inline: auto;
    }

    .models {
        display: flex;
        gap: 1rem;
    }

    .models button {
        flex: 1;
    }

    .models button.active {
        background-color: #a1a1a1;
        border-color: #a1a1a1;
        color: black;
    }

    .result-list {
        display: flex;
        flex-direction: column;
    }


</style>