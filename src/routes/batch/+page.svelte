<script>
    let { data } = $props();
</script>

<main>
    <h1 class="fs-700 bold">Batches</h1>
    
    <ul>
        {#each data.batches as b}
            <li>
                <a href={`/batch/${b.batchID}`}>
                    #{b.batchID} — {b.query}
                </a>
            </li>
        {/each}
    </ul>
</main>

<style>
    main {
        padding: 1rem;
    }
</style>