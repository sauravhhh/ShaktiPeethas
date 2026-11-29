// Detail page — reads ?slug=, loads data.json, finds the matching peeth.
// No peetha data is hardcoded here.
function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function showNotFound() {
  document.getElementById('detail-content').style.display = 'none';
  document.getElementById('not-found').style.display = 'block';
  document.title = 'Peeth not found — 52 Shakti Peethas';
}

const params = new URLSearchParams(window.location.search);
const slug = params.get('slug');

if (!slug) {
  showNotFound();
} else {
  fetch('data.json')
    .then(r => { if (!r.ok) throw new Error('Could not load data.json'); return r.json(); })
    .then(data => {
      const peethas = data.slice().sort((a, b) => a.id - b.id);
      const p = peethas.find(x => x.slug === slug);
      if (!p) { showNotFound(); return; }

      document.title = p.name + ' — 52 Shakti Peethas';
      setText('peeth-name', p.id + '. ' + p.name);
      setText('peeth-place', p.place + ', ' + p.state + ', ' + p.country);
      setText('fact-goddess', p.goddess);
      setText('fact-bhairava', p.bhairava || '—');
      setText('fact-bodypart', p.bodyPart);
      setText('fact-location', p.place + ', ' + p.state + ', ' + p.country);
      setText('significance', p.significance);

      const approx = ((p.significance || '') + ' ' + (p.stationNote || '')).toLowerCase();
      if (approx.includes('approx') || approx.includes('unidentified')) {
        document.getElementById('approx-tag').style.display = 'inline-block';
      }

      // How to reach — nearest railway station
      setText('station-name', p.nearestStation || '—');
      setText('station-code', p.stationCode ? '(' + p.stationCode + ')' : '');
      setText('station-distance', (p.stationDistanceKm === null || p.stationDistanceKm === undefined)
        ? '—'
        : p.stationDistanceKm + ' km');
      const noteEl = document.getElementById('station-note');
      if (p.stationNote) { noteEl.textContent = p.stationNote; noteEl.style.display = 'block'; }

      // Links
      const mapsLink = document.getElementById('google-maps-link');
      mapsLink.href = 'https://www.google.com/maps?q=' + p.lat + ',' + p.lng;

      const idx = peethas.findIndex(x => x.slug === slug);
      const prev = peethas[idx - 1];
      const next = peethas[idx + 1];
      const prevLink = document.getElementById('prev-link');
      const nextLink = document.getElementById('next-link');
      if (prev) { prevLink.href = 'detail.html?slug=' + encodeURIComponent(prev.slug); prevLink.textContent = '← ' + prev.id + '. ' + prev.name; }
      else { prevLink.style.display = 'none'; }
      if (next) { nextLink.href = 'detail.html?slug=' + encodeURIComponent(next.slug); nextLink.textContent = next.id + '. ' + next.name + ' →'; }
      else { nextLink.style.display = 'none'; }

      // Mini map
      const mini = L.map('mini-map').setView([p.lat, p.lng], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mini);
      const icon = L.divIcon({
        className: '',
        html: '<div class="peeth-marker">' + p.id + '</div>',
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });
      L.marker([p.lat, p.lng], { icon }).addTo(mini).bindPopup(p.name).openPopup();
    })
    .catch(err => {
      console.error(err);
      showNotFound();
    });
}
