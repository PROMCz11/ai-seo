<script>
    let query = $state('');
    let loading = $state(false);
    let status = $state('');
    let lastBatch = $state(null);

    const availableModels = ["openai", "perplexity", "grok"];
    let selectedModels = $state(["openai"]);
    let count = $state(5);

    const toggleModel = (model) => {
        if (selectedModels.includes(model)) {
            selectedModels = selectedModels.filter(m => m !== model);
        } else {
            selectedModels = [...selectedModels, model];
        }
    };

    const iterate = async () => {
        if (!query || loading || selectedModels.length === 0 || count <= 0) return;

        loading = true;
        status = 'Running batch…';
        lastBatch = null;

        try {
            const res = await fetch('/api/batch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query,
                    models: selectedModels,
                    count
                })
            });

            const resJSON = await res.json();

            if (!resJSON?.status) {
                throw new Error(resJSON?.message || 'Request failed');
            }

            lastBatch = resJSON.data.batchID;
            status = `Batch #${lastBatch} created successfully`;
        } catch (err) {
            status = `Error: ${err.message}`;
        } finally {
            loading = false;
        }
    };

    const handleKey = (e) => {
        if (e.key === 'Enter') iterate();
    };
</script>

<main>
    <section class="controls">
        <input
            bind:value={query}
            onkeydown={handleKey}
            type="text"
            placeholder="Query …"
            disabled={loading}
        />

        <button onclick={iterate} disabled={loading || !query || selectedModels.length === 0}>
            {loading ? 'Running…' : 'Iterate'}
        </button>
    </section>

    <section class="options">
        <div class="models">
            {#each availableModels as model}
                <label>
                    <input
                        type="checkbox"
                        checked={selectedModels.includes(model)}
                        onchange={() => toggleModel(model)}
                        disabled={loading}
                    />
                    {model}
                </label>
            {/each}
        </div>

        <div class="count">
            <label>
                Count:
                <input
                    type="number"
                    min="1"
                    bind:value={count}
                    disabled={loading}
                />
            </label>
        </div>
    </section>

    {#if status}
        <p class="status">{status}</p>
    {/if}

    {#if lastBatch}
        <a class="result-link" href={`/batch/${lastBatch}`}>
            Open batch #{lastBatch}
        </a>
    {/if}
</main>

<style>
    main {
        padding: 1rem;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        max-width: 800px;
    }

    .controls {
        display: flex;
        gap: 0.5rem;
    }

    input[type="text"] {
        flex: 1;
    }

    .options {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
        opacity: 0.9;
    }

    .models {
        display: flex;
        gap: 0.75rem;
        flex-wrap: wrap;
    }

    .count input {
        width: 4rem;
        margin-left: 0.25rem;
    }

    .status {
        opacity: 0.8;
    }

    .result-link {
        text-decoration: underline;
    }
</style>