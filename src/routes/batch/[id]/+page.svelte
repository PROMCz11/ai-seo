<script>
    let { data } = $props();
</script>

<main>
    <h1 class="fs-700 bold">Top URLs</h1>
    
    <table>
        <thead>
            <tr>
                <th>Rank</th>
                <th>URL</th>
                <th>Runs</th>
                <th>Models</th>
            </tr>
        </thead>
    
        <tbody>
            {#each data.top as u, i}
                <tr>
                    <td>{i + 1}</td>
                    <td><a href={u.url} target="_blank">{u.url}</a></td>
                    <td class="fs-400">{u.run_diversity}</td>
                    <td class="fs-400">{u.model_diversity}</td>
                </tr>
            {/each}
        </tbody>
    </table>
</main>

<style>
    main {
        padding: 1rem;
    }

    th {
        padding-inline-end: .5rem;
    }
</style>