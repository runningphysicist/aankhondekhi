async function renderBooks() {
  let books;
  try {
    const response = await fetch('content/books.json');
    if (!response.ok) throw new Error(`Could not load books data: ${response.status}`);
    books = await response.json();
  } catch (error) {
    console.error(error);
    document.getElementById('booksContent').innerHTML = '<p class="text-coral">Book data could not be loaded.</p>';
    return;
  }
  document.getElementById('booksContent').innerHTML = `
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      ${books.map(({title, author, publisher, year, status, category, image, link, summary}) => `
        <article class="card rounded-2xl overflow-hidden">
          ${image ? `<img src="${image}" alt="${title}" class="w-full h-64 object-cover" loading="lazy" />` : ''}
          <div class="p-5">
          <div class="flex items-start justify-between gap-3">
            <span class="inline-flex rounded-full bg-saffron/10 px-2.5 py-1 text-[11px] font-medium text-saffron">${category}</span>
            <span class="text-xs text-muted">${status}</span>
          </div>
          <h2 class="mt-4 font-serif text-xl font-semibold leading-snug">${title}</h2>
          <p class="mt-2 text-sm text-muted">${author}</p>
          ${summary ? `<p class="mt-3 text-sm leading-relaxed">${summary}</p>` : ''}
          <p class="mt-4 font-mono text-[11px] text-muted">${publisher}${year ? ` · ${year}` : ''}</p>
          ${link ? `<a href="${link}" target="_blank" rel="noopener" class="mt-4 inline-flex text-xs font-medium text-tealDeep">View book <i class="fa-solid fa-arrow-up-right-from-square ml-1"></i></a>` : ''}
          </div>
        </article>
      `).join('')}
    </div>
  `;
}
