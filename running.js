async function renderRunning() {
  let runs;
  try {
    const response = await fetch('content/running.json');
    if (!response.ok) throw new Error(`Could not load running data: ${response.status}`);
    runs = await response.json();
  } catch (error) {
    console.error(error);
    document.getElementById('runningContent').innerHTML = '<p class="text-coral">Running data could not be loaded.</p>';
    return;
  }
  document.getElementById('runningContent').innerHTML = `
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
      ${[
        ['6', '10k runs'],
        ['2', 'half marathons'],
        ['1', 'marathon'],
        ['2026', 'race year'],
      ].map(([value, label]) => `
        <div class="card rounded-2xl p-4 text-center">
          <div class="font-serif text-3xl font-semibold text-tealDeep">${value}</div>
          <div class="mt-1 text-xs uppercase tracking-wider text-muted">${label}</div>
        </div>
      `).join('')}
    </div>
    <div class="overflow-x-auto card rounded-2xl">
      <table class="w-full text-left text-sm">
        <thead class="border-b border-rule text-xs uppercase tracking-wider text-muted">
          <tr><th class="p-4">Race</th><th class="p-4">Distance</th><th class="p-4">Location</th><th class="p-4">Date</th><th class="p-4">Time</th></tr>
        </thead>
        <tbody>
          ${runs.map(({name, distance, location, date, time, eventLink}) => `
            <tr class="border-b border-rule last:border-0">
              <td class="p-4 font-medium">${eventLink ? `<a href="${eventLink}" target="_blank" rel="noopener" class="hover:text-tealDeep">${name} <i class="fa-solid fa-arrow-up-right-from-square ml-1 text-[10px]"></i></a>` : name}</td><td class="p-4">${distance}</td><td class="p-4 text-muted">${location}</td><td class="p-4 text-muted">${date}</td><td class="p-4 font-mono text-coral">${time || '—'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}
