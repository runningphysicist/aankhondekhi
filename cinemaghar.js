async function renderCinemaghar() {
  let cinema;
  try {
    const response = await fetch('content/cinemaghar.json');
    if (!response.ok) throw new Error(`Could not load movie data: ${response.status}`);
    cinema = await response.json();
  } catch (error) {
    console.error(error);
    document.getElementById('cinemagharContent').innerHTML = '<p class="text-coral">Movie data could not be loaded.</p>';
    return;
  }
  const card = ({title, language, genre, year, rating, director, image}) => `
    <article class="card rounded-2xl overflow-hidden">
      ${image ? `<button type="button" class="block w-full" onclick="openImageModal('${image}', '${title.replace(/'/g, "\\'")}')" aria-label="Expand poster for ${title}"><img src="${image}" alt="${title}" class="w-full aspect-[2/3] object-cover" loading="lazy" /></button>` : ''}
      <div class="p-5">
        <div class="flex items-center justify-between gap-3 text-xs text-muted">
          <span>${language}</span><span>${year}</span>
        </div>
        <h2 class="mt-4 font-serif text-xl font-semibold">${title}</h2>
        <p class="mt-2 text-sm text-muted">${genre}</p>
        ${director ? `<p class="mt-2 text-xs text-muted">${director}</p>` : ''}
        <p class="mt-5 text-sm">${rating}</p>
      </div>
    </article>`;
  document.getElementById('cinemagharContent').innerHTML = `
    <h2 class="font-serif text-2xl font-semibold">Movies</h2>
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      ${cinema.movies.map(card).join('')}
    </div>
    <h2 class="mt-10 font-serif text-2xl font-semibold">TV</h2>
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      ${cinema.tv.map(card).join('')}
    </div>
  `;
}
