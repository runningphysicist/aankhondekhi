async function renderInteresting() {
  let interestingThings;
  try {
    const response = await fetch('content/interesting.json');
    if (!response.ok) throw new Error(`Could not load interesting items: ${response.status}`);
    interestingThings = await response.json();
  } catch (error) {
    console.error(error);
    document.getElementById('interestingContent').innerHTML = '<p class="text-coral">Interesting items could not be loaded.</p>';
    return;
  }
  document.getElementById('interestingContent').innerHTML = `
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      ${interestingThings.map(({title, href, category, type}) => `
        <a ${href === '#' ? '' : `href="${href}" target="_blank" rel="noopener"`} class="card rounded-2xl p-5 block group">
          <div class="flex items-center justify-between">
            <span class="inline-flex rounded-full bg-indigoTint px-2.5 py-1 text-[11px] font-medium text-indigoSlate">${category}</span>
            ${href === '#' ? '' : '<i class="fa-solid fa-arrow-up-right-from-square text-xs text-muted group-hover:text-tealDeep"></i>'}
          </div>
          <h2 class="mt-4 font-serif text-lg font-semibold leading-snug">${title}</h2>
          <p class="mt-3 text-xs text-muted">${type}</p>
        </a>
      `).join('')}
    </div>
  `;
}
