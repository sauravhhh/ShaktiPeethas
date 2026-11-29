// 52 Shakti Peethas map — data is loaded from data.json only.
// No coordinates are hardcoded here; pins come from the fetched file.
let allPeethas = [];
let map;
let markersLayer;

function isApprox(p) {
  const text = ((p.significance || '') + ' ' + (p.stationNote || '')).toLowerCase();
  return text.includes('approx') || text.includes('unidentified');
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function initMap() {
  map = L.map('map').setView([23.5, 82.0], 5);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  markersLayer = L.layerGroup().addTo(map);
}

function addMarkers(peethas) {
  markersLayer.clearLayers();
  peethas.forEach(p => {
    const icon = L.divIcon({
      className: '',
      html: '<div class="peeth-marker' + (isApprox(p) ? ' approx' : '') + '">' + p.id + '</div>',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -16]
    });
    const approxTag = isApprox(p) ? '<p><span class="tag">approx. location</span></p>' : '';
    const popupHtml =
      '<h3>' + p.id + '. ' + esc(p.name) + '</h3>' +
      '<p><strong>Goddess:</strong> ' + esc(p.goddess) + '</p>' +
      '<p><strong>Place:</strong> ' + esc(p.place) + ', ' + esc(p.state) + ', ' + esc(p.country) + '</p>' +
      '<p><strong>Body part:</strong> ' + esc(p.bodyPart) + '</p>' +
      approxTag +
      '<a class="btn" href="detail.html?slug=' + encodeURIComponent(p.slug) + '" target="_blank" rel="noopener">View details</a>';
    L.marker([p.lat, p.lng], { icon, title: p.name })
      .bindPopup(popupHtml)
      .addTo(markersLayer);
  });
  if (peethas.length) {
    map.fitBounds(L.latLngBounds(peethas.map(p => [p.lat, p.lng])).pad(0.12));
  }
}

function renderList(peethas) {
  const list = document.getElementById('peeth-list');
  const count = document.getElementById('result-count');
  count.textContent = peethas.length + ' of 52 peethas shown';
  if (!peethas.length) {
    list.innerHTML = '<p class="empty">No peethas match your search. Try a different name, place or country.</p>';
    return;
  }
  list.innerHTML = peethas.map(p =>
    '<a class="card" href="detail.html?slug=' + encodeURIComponent(p.slug) + '" target="_blank" rel="noopener">' +
    '<h3><span class="num">' + p.id + '.</span> ' + esc(p.name) + '</h3>' +
    '<p>' + esc(p.place) + ', ' + esc(p.state) + ' — ' + esc(p.country) + '</p>' +
    '<p class="meta"><strong>Goddess:</strong> ' + esc(p.goddess) + '</p>' +
    '<p class="meta"><strong>Body part:</strong> ' + esc(p.bodyPart) + '</p>' +
    (isApprox(p) ? '<p><span class="tag">approx. location</span></p>' : '') +
    '<p class="meta"><strong>Nearest station:</strong> ' + esc(p.nearestStation || '—') + '</p>' +
    '</a>'
  ).join('');
}

function applyFilters() {
  const q = (document.getElementById('search').value || '').trim().toLowerCase();
  const country = document.getElementById('country-filter').value;
  const filtered = allPeethas.filter(p => {
    const hay = (p.name + ' ' + p.place + ' ' + p.state + ' ' + p.country + ' ' + p.goddess).toLowerCase();
    return (!q || hay.includes(q)) && (!country || p.country === country);
  });
  addMarkers(filtered);
  renderList(filtered);
}

function fillCountryFilter() {
  const select = document.getElementById('country-filter');
  const countries = [...new Set(allPeethas.map(p => p.country))].sort();
  countries.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    select.appendChild(opt);
  });
}

fetch('data.json')
  .then(r => { if (!r.ok) throw new Error('Could not load data.json'); return r.json(); })
  .then(data => {
    allPeethas = data.slice().sort((a, b) => a.id - b.id);
    document.getElementById('total-count').textContent = allPeethas.length + ' peethas';
    initMap();
    fillCountryFilter();
    applyFilters();
    document.getElementById('search').addEventListener('input', applyFilters);
    document.getElementById('country-filter').addEventListener('change', applyFilters);
  })
  .catch(err => {
    document.getElementById('peeth-list').innerHTML =
      '<p class="empty">Could not load the peetha data. Please check that data.json sits next to this page and reload.</p>';
    console.error(err);
  });
