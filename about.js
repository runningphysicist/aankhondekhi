async function renderAbout() {
  const container = document.getElementById('aboutContent');
  try {
    const response = await fetch('content/about.json');
    if (!response.ok) throw new Error(`Could not load about data: ${response.status}`);
    const about = await response.json();

    const sections = [
      ['travel', 'Travel', 'Places and routes', 'bg-tealTint'],
      ['books', 'Books', 'My bookshelf', 'bg-amberTint'],
      ['cinemaghar', 'Cinemaghar', 'Films and series', 'bg-indigoTint'],
      ['running', 'Running', 'Running log', 'bg-coralTint'],
    ];

    container.innerHTML = `
      <div class="flex flex-col items-center text-center">
        <img src="${about.photo}" alt="${about.name}" class="w-44 h-44 sm:w-56 sm:h-56 rounded-full object-cover ring-1 ring-rule" />
        <h1 class="mt-6 font-serif text-4xl sm:text-5xl font-semibold">${about.name}</h1>
        <div class="mt-5 max-w-2xl space-y-4 text-base sm:text-lg leading-relaxed">
          ${about.paragraphs.map(text => `<p>${text}</p>`).join('')}
        </div>
        <a href="https://runningphysicist.github.io/" class="mt-5 inline-flex items-center gap-2 text-sm font-medium text-tealDeep">
          <i class="fa-solid fa-graduation-cap"></i> My academic website
        </a>
      </div>
      <div class="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
        ${sections.map(([route, title, caption, tint]) => `
          <a href="#${route}" class="card group block rounded-2xl overflow-hidden text-center">
            <div class="${tint} p-3">
              <img src="assets/creatures/${route}.svg" alt="" class="w-full aspect-[5/4] transition-transform duration-300 motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-3" />
            </div>
            <div class="p-4">
              <h2 class="font-serif text-xl font-semibold">${title}</h2>
              <p class="mt-1 text-xs text-muted">${caption}</p>
            </div>
          </a>
        `).join('')}
      </div>
    `;
  } catch (error) {
    console.error(error);
    container.innerHTML = '<p class="text-coral">About page could not be loaded.</p>';
  }
}
