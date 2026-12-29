let travelStops = [];

async function renderTravel() {
  try {
    const response = await fetch('content/travel.json');
    if (!response.ok) throw new Error(`Could not load travel data: ${response.status}`);
    travelStops = (await response.json()).map(normaliseTrip);
    travelStops.sort((a, b) => getStartTime(b) - getStartTime(a));
    window.travelStops = travelStops;
  } catch (error) {
    console.error(error);
    document.getElementById('travelContent').innerHTML = '<p class="text-coral">Travel data could not be loaded.</p>';
    return;
  }

  window.travelMapInstance = L.map('travelMap', { scrollWheelZoom: false }).setView([52.5, 18.0], 4);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(window.travelMapInstance);

  travelStops.forEach((stop, index) => {
    // Coordinates are filled in when publishing, so a local preview may lack them.
    if (typeof stop.lat !== 'number' || typeof stop.lng !== 'number') return;
    L.circleMarker([stop.lat, stop.lng], {
      radius: 7,
      color: '#146b70',
      weight: 2,
      fillColor: index === 0 ? '#d15b34' : '#e8f3f2',
      fillOpacity: 1,
    }).bindPopup(`<strong>${stop.city}</strong><br>${stop.country}<br><small>${stop.dates}</small>`)
      .addTo(window.travelMapInstance);
  });

  document.getElementById('travelContent').innerHTML = `
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      ${travelStops.map((stop, index) => `
        <a href="#travel/${getTripSlug(stop)}" class="card block rounded-2xl overflow-hidden" aria-label="Open details for ${stop.city}">
          ${stop.image
            ? `<img src="${stop.image}" alt="${stop.city}" class="w-full aspect-[4/3] object-cover" loading="lazy" />`
            : '<div class="w-full aspect-[4/3] bg-sand flex items-center justify-center text-muted"><i class="fa-solid fa-location-dot text-2xl"></i></div>'}
          <div class="p-5">
            <div class="flex flex-wrap items-baseline gap-x-2">
              <span class="font-serif text-xl font-semibold">${stop.city}</span>
              <span class="text-xs uppercase tracking-[0.12em] text-muted">${stop.country}</span>
            </div>
            ${stop.destinationType ? `
              <div class="mt-2 flex flex-wrap gap-1.5">
                ${stop.destinationType.split(',').map(tag => `
                  <span class="rounded-full border border-rule/70 bg-sand px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">${tag.trim()}</span>
                `).join('')}
              </div>
            ` : ''}
            <div class="mt-4 font-mono text-xs text-coral">${stop.dates}</div>
          </div>
        </a>
      `).join('')}
    </div>
    <section class="mt-12 space-y-5" aria-labelledby="travelSummaryTitle">
      <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p class="font-mono text-xs uppercase tracking-[0.18em] text-tealDeep">At a glance</p>
          <h2 id="travelSummaryTitle" class="mt-2 font-serif text-3xl font-semibold">Travel summary</h2>
        </div>
        <label class="flex items-center gap-2 text-sm text-muted">
          <span>Year</span>
          <select id="travelYearSelect" onchange="renderTravelSummary(this.value)" class="rounded-xl border border-rule bg-surface px-3 py-2 text-ink">
            ${getTravelYears().map(year => `<option value="${year}" ${year === getTravelYears()[0] ? 'selected' : ''}>${year}</option>`).join('')}
          </select>
        </label>
      </div>
      <div id="travelSummary"></div>
    </section>
  `;

  renderTravelSummary(getTravelYears()[0]);
}

// Converts the fields saved by the online editor into the text shown on the page.
function normaliseTrip(trip) {
  const format = value => {
    const [year, month, day] = value.slice(0, 10).split('-').map(Number);
    return new Date(year, month - 1, day)
      .toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };
  const start = trip.startDate || trip.endDate;
  const types = trip.destinationType;

  return {
    ...trip,
    dates: start ? `${format(start)}–${format(trip.endDate || start)}` : '',
    destinationType: Array.isArray(types) ? types.join(', ') : types,
    image: trip.image || (trip.gallery || [])[0],
  };
}

function getStartTime(stop) {
  return Date.parse((stop.dates || '').split(/–|→|-/)[0].trim()) || 0;
}

function getTripSlug(stop) {
  const start = new Date(getStartTime(stop));
  const date = [start.getFullYear(), start.getMonth() + 1, start.getDate()]
    .map(part => String(part).padStart(2, '0'))
    .join('-');
  const city = stop.city
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${city}-${date}`;
}

function renderTripPage(stop) {
  // The card photo belongs to the list; the page repeats it only when there are no others.
  const photos = (stop.gallery || []).filter(src => src !== stop.image);
  const photoButton = (src, classes) => {
    const url = src.split('/').map(encodeURIComponent).join('/').replace(/'/g, '%27');
    return `<button type="button" class="${classes} block w-full overflow-hidden" onclick="openImageModal('${url}', '${stop.city.replace(/'/g, '’')}')" aria-label="Expand photo">
      <img src="${url}" alt="${stop.city}" class="w-full ${photos.length ? '' : 'max-h-[480px] object-cover'}" loading="lazy" />
    </button>`;
  };
  const notes = (stop.notes || '').replace(
    /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener" class="text-tealDeep underline break-all">$1</a>'
  );

  document.getElementById('tripContent').innerHTML = `
    <a href="#travel" class="inline-flex items-center gap-2 text-sm font-medium text-tealDeep">
      <i class="fa-solid fa-arrow-left"></i> All trips
    </a>
    ${!photos.length && stop.image ? photoButton(stop.image, 'mt-5 rounded-2xl') : ''}
    <div class="mt-8 flex flex-wrap items-baseline gap-x-3">
      <h1 class="font-serif text-4xl sm:text-5xl font-semibold">${stop.city}</h1>
      <span class="text-sm uppercase tracking-[0.12em] text-muted">${stop.country}</span>
    </div>
    ${stop.destinationType ? `
      <div class="mt-4 flex flex-wrap gap-1.5">
        ${stop.destinationType.split(',').map(tag => `
          <span class="rounded-full border border-rule/70 bg-sand px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">${tag.trim()}</span>
        `).join('')}
      </div>` : ''}
    <div class="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-y border-rule py-4 text-sm text-muted">
      <span><i class="fa-solid fa-calendar mr-2"></i>${stop.dates}</span>
      ${stop.pin ? `<span><i class="fa-solid fa-location-dot mr-2"></i>${stop.pin}</span>` : ''}
    </div>
    ${notes
      ? `<p class="mt-6 text-base sm:text-lg leading-relaxed whitespace-pre-line">${notes}</p>`
      : '<p class="mt-6 text-base leading-relaxed text-muted">No additional notes for this visit.</p>'}
    ${stop.link ? `<a href="${stop.link}" target="_blank" rel="noopener" class="mt-5 inline-flex text-sm font-medium text-tealDeep">Visit website <i class="fa-solid fa-arrow-up-right-from-square ml-1.5"></i></a>` : ''}
    ${photos.length ? `
      <h2 class="mt-10 font-serif text-2xl font-semibold">Pictures</h2>
      <div class="mt-4 columns-1 sm:columns-2 gap-3">
        ${photos.map(src => photoButton(src, 'mb-3 break-inside-avoid rounded-xl')).join('')}
      </div>` : ''}
  `;
}

function getTravelYear(stop) {
  const match = (stop.dates || '').match(/\b(19|20)\d{2}\b/);
  return match ? match[0] : '';
}

function getTravelYears() {
  return [...new Set(travelStops.map(getTravelYear).filter(Boolean))]
    .sort((a, b) => Number(b) - Number(a));
}

function getStartMonth(stop) {
  const match = (stop.dates || '').match(/^([A-Za-z]+)/);
  if (!match) return null;
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const monthIndex = months.findIndex(month => month.toLowerCase().startsWith(match[1].toLowerCase()));
  return monthIndex >= 0 ? monthIndex : null;
}

function getTravelDuration(stop) {
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const parts = (stop.dates || '').split(/–|→|-/);
  if (parts.length < 2) return 1;

  const parseDate = text => {
    const match = text.trim().match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/);
    if (!match) return null;
    const month = months.findIndex(name => name.toLowerCase().startsWith(match[1].toLowerCase()));
    return month >= 0 ? new Date(Number(match[3]), month, Number(match[2])) : null;
  };

  const start = parseDate(parts[0]);
  const end = parseDate(parts[1]);
  if (!start || !end) return 1;
  return Math.max(1, Math.round((end - start) / 86400000) + 1);
}

function renderTravelSummary(year) {
  const selected = travelStops.filter(stop => getTravelYear(stop) === String(year));
  const countryCounts = {};
  const monthCounts = Array(12).fill(0);
  let travelDays = 0;

  selected.forEach(stop => {
    countryCounts[stop.country] = (countryCounts[stop.country] || 0) + 1;
    const month = getStartMonth(stop);
    if (month !== null) monthCounts[month] += 1;
    travelDays += getTravelDuration(stop);
  });

  const countryEntries = Object.entries(countryCounts).sort((a, b) => b[1] - a[1]);
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const maxCountry = Math.max(1, ...countryEntries.map(([, count]) => count));
  const maxMonth = Math.max(1, ...monthCounts);

  document.getElementById('travelSummary').innerHTML = `
    <div class="summary-shell p-4 sm:p-6">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        ${[
          [selected.length, 'Trips', 'fa-route', 'rgb(var(--tealTint))'],
          [new Set(selected.map(stop => stop.country)).size, 'Countries', 'fa-earth-americas', 'rgb(var(--amberTint))'],
          [new Set(selected.map(stop => stop.city)).size, 'Cities', 'fa-city', 'rgb(var(--coralTint))'],
          [travelDays, 'Travel days', 'fa-calendar-check', 'rgb(var(--indigoTint))'],
        ].map(([value, label, icon, color]) => `
          <div class="summary-stat p-4 sm:p-5">
            <div class="relative z-[1] flex h-10 w-10 items-center justify-center rounded-full border border-rule text-tealDeep" style="background:${color}">
              <i class="fa-solid ${icon} text-sm"></i>
            </div>
            <div class="relative z-[1] mt-4 font-serif text-3xl font-semibold">${value}</div>
            <div class="relative z-[1] mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-muted">${label}</div>
          </div>
        `).join('')}
      </div>

      <div class="mt-5 grid lg:grid-cols-2 gap-5">
        <div class="summary-panel p-5 sm:p-6">
          <div class="flex items-center justify-between">
            <h3 class="font-serif text-xl font-semibold">Trips by country</h3>
            <i class="fa-solid fa-globe text-xl text-tealDeep"></i>
          </div>
          <div class="mt-5 space-y-4">
          ${countryEntries.length ? countryEntries.map(([country, count]) => `
            <div>
              <div class="mb-1.5 flex items-center justify-between text-sm">
                <span>${country}</span><span class="font-mono text-xs text-muted">${count}</span>
              </div>
              <div class="h-3 rounded-full border border-rule/50 bg-sand overflow-hidden">
                <div class="h-full rounded-full border-r border-rule/40 bg-gradient-to-r from-tealDeep to-coral" style="width:${(count / maxCountry) * 100}%"></div>
              </div>
            </div>
          `).join('') : '<p class="text-sm text-muted">No travel recorded for this year.</p>'}
          </div>
        </div>

        <div class="summary-panel p-5 sm:p-6">
          <div class="flex items-center justify-between">
            <h3 class="font-serif text-xl font-semibold">Trips by month</h3>
            <i class="fa-solid fa-chart-column text-xl text-coral"></i>
          </div>
          <div class="mt-5 h-44 flex items-end gap-1.5 sm:gap-2">
            ${monthCounts.map((count, index) => {
              const colors = ['#146b70','#2d86a8','#d99226','#d15b34','#6d69a8'];
              const color = colors[index % colors.length];
              return `
                <div class="h-full flex-1 flex flex-col items-center justify-end gap-1.5">
                  <span class="text-xs font-mono text-muted">${count || ''}</span>
                  <div class="w-full min-h-[4px] rounded-t-md border-x border-t border-rule/40" style="height:${count ? Math.max(14, (count / maxMonth) * 78) : 4}px;background:${color}" title="${monthNames[index]}: ${count} trip${count === 1 ? '' : 's'}"></div>
                  <span class="text-[9px] sm:text-[11px] text-muted">${monthNames[index]}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}
