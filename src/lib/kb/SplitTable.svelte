<script lang="ts">
  import reports from '#lib/data/reports-4471.json';
  import notes from '#lib/data/desk-notes.json';
  import { causeOf, uniqueById, type Report } from '#lib/kb/causes';
  import { tenantOf } from '#lib/kb/locales';

  // One row per problem. The cause comes from the tenant and the way in (causes.ts); a report the
  // desk read as a one-day move is not a flipped month, whatever tenant it came from.
  let { ticket, repo }: { ticket: number; repo: string } = $props();

  const merged = $derived(uniqueById(reports as Report[]).filter((r) => r.mergedInto === ticket));
  const problemOf = (r: Report) => (notes.oneDayMove.includes(r.id) ? 'one-day' : (causeOf(r, tenantOf(r)) ?? 'unplaced'));
  const ROWS = [
    { key: 'parser', issue: 1, what: 'The shared parser reads a day-first date month first.' },
    { key: 'hint', issue: 2, what: 'booking-v3 prints MM/DD/YYYY under its date field for tenants who write the day first.' },
    { key: 'one-day', issue: 3, what: 'The date moves by one day. The month is right.' },
    { key: 'unplaced', issue: 0, what: 'No tenant on file.' },
  ];
  const rows = $derived(
    ROWS.map((row) => {
      const rs = merged.filter((r) => problemOf(r) === row.key);
      const days = rs.map((r) => r.receivedAt.slice(0, 10)).sort();
      const other = rs.filter((r) => r.meta.intakeTag !== row.key).length;
      return { ...row, n: rs.length, tenants: new Set(rs.map((r) => r.tenant)).size, first: days[0], last: days[days.length - 1], other };
    }).filter((row) => row.n > 0),
  );
</script>

<p><strong>{merged.length}</strong> reports in #{ticket} · <strong>{rows.length}</strong> problems</p>

<table>
  <thead><tr><th>problem</th><th>reports</th><th>tenants</th><th>seen</th><th>intake tagged otherwise</th><th>ticket</th></tr></thead>
  <tbody>
    {#each rows as r (r.key)}
      <tr>
        <td><code>{r.key}</code><br />{r.what}</td>
        <td>{r.n}</td>
        <td>{r.tenants}</td>
        <td>{r.first} → {r.last}</td>
        <td>{r.other}</td>
        <td>{#if r.issue}<a href="{repo}/issues/{r.issue}">#{r.issue}</a>{:else}—{/if}</td>
      </tr>
    {/each}
  </tbody>
</table>
