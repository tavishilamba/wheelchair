const byId = id => document.getElementById(id);
const form = byId('journey');
const names = {car:'Driving', transit:'Public transport', walk:'Walking', wheelchair:'Wheelchair'};
const colours = {car:'#2451af', transit:'#7641a2', walk:'#216994', wheelchair:'#166449'};
const locations = {start:null, end:null};
let pending;
let map, drawing;
if (window.L) {
  map = L.map('map', {minZoom:2, maxZoom:19}).setView([51.51,-0.126],14);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
  }).addTo(map);
  drawing = L.featureGroup().addTo(map);
} else {
  byId('map-label').textContent = 'Map unavailable';
}

function status(message) { byId('status').textContent = message; }
function clearJourney() {
  pending?.abort();
  drawing?.clearLayers();
  byId('map-label').textContent = map ? 'Journey map' : 'Map unavailable';
  byId('result').hidden = true;
  status('');
}
function setPlace(id, choice) {
  locations[id] = choice;
  byId(id).value = choice.name;
  byId(id+'-hits').replaceChildren();
}
async function request(endpoint, data, signal) {
  const response = await fetch('/api/'+endpoint, {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data), signal
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}
async function resolve(id, signal) {
  if (locations[id]) return true;
  const query = byId(id).value.trim();
  const coordinate = query.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (coordinate) {
    setPlace(id, {name:query, point:coordinate.slice(1).map(Number)});
    return true;
  }
  const hits = await request('search', {query}, signal);
  if (signal.aborted) return false;
  const choices = byId(id+'-hits');
  choices.replaceChildren();
  for (const choice of hits) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = choice.name;
    button.onclick = () => { setPlace(id, choice); directions(); };
    choices.append(button);
  }
  status(hits.length ? 'Choose a match for the '+(id === 'start' ? 'starting point.' : 'destination.') : 'No matching place. Try adding a city or postcode.');
  choices.firstElementChild?.focus();
  return false;
}
function show(result, mode) {
  byId('summary').textContent = result.minutes+' min · '+names[mode]+(result.km == null ? '' : ' · '+result.km.toFixed(1)+' km');
  const formatTime = value => new Date(value).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
  byId('timing').textContent = result.departure ? formatTime(result.departure)+' departure → '+formatTime(result.arrival)+' arrival (device time)' : '';
  byId('steps').replaceChildren(...result.steps.map(text => {
    const step = document.createElement('li');
    step.textContent = text;
    return step;
  }));
  byId('result').hidden = false;
  status(map && result.lines.length ? 'Directions ready.' : 'Directions ready. Route map unavailable.');
  if (!map) return;
  for (const line of result.lines) L.polyline(line, {color:colours[mode], weight:7}).addTo(drawing);
  for (const [id, label] of [['start','Start'],['end','Destination']]) {
    L.circleMarker(locations[id].point, {radius:8,color:colours[mode],fillColor:'#fff',fillOpacity:1,weight:3})
      .bindTooltip(label).addTo(drawing);
  }
  map.fitBounds(drawing.getBounds(), {padding:[45,45], maxZoom:17});
  byId('map-label').textContent = names[mode]+' route';
}
async function directions() {
  clearJourney();
  pending = new AbortController();
  const {signal} = pending;
  const mode = new FormData(form).get('mode');
  status('Finding directions…');
  try {
    if (!await resolve('start',signal) || !await resolve('end',signal)) return;
    const result = await request('route', {mode,start:locations.start.point,end:locations.end.point},signal);
    if (!signal.aborted) show(result,mode);
  } catch (error) {
    if (!signal.aborted) status(error.message || 'Directions are temporarily unavailable.');
  }
}
form.addEventListener('submit', event => { event.preventDefault(); directions(); });
form.addEventListener('change', event => {
  if (event.target.name === 'mode' && locations.start && locations.end) directions();
});
for (const id of ['start','end']) {
  byId(id).addEventListener('input', () => {
    locations[id] = null;
    byId(id+'-hits').replaceChildren();
    clearJourney();
  });
}
byId('swap').onclick = () => {
  clearJourney();
  [byId('start').value, byId('end').value] = [byId('end').value, byId('start').value];
  [locations.start, locations.end] = [locations.end, locations.start];
  for (const id of ['start','end']) byId(id+'-hits').replaceChildren();
  if (locations.start && locations.end) directions();
};
byId('example').onclick = () => {
  setPlace('start', {name:'Trafalgar Square, London',point:[51.5079,-0.128]});
  setPlace('end', {name:'Covent Garden, London',point:[51.5125,-0.123]});
  directions();
};
