const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const toast = $('#toast');
let toastTimer;
let isPlaying = false;
let currentFrame = 0;
let layerNumber = 3;
let zoom = 100;
let playheadPosition = 50;
let hiddenTracks = new Set();
let lockedTracks = new Set();
let playTimer;

function icon(name) { return `<svg><use href="#i-${name}"/></svg>`; }
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1900);
}
function formatTime(frame) {
  const seconds = Math.floor(frame / 30);
  const frames = frame % 30;
  return `00:${String(seconds).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
}
function updatePlayhead() {
  const time = formatTime(currentFrame);
  $('#playhead').style.left = `${playheadPosition}%`;
  playheadHandle.setAttribute('aria-valuenow', String(currentFrame));
  playheadHandle.setAttribute('aria-valuetext', time);
  $('.playhead-time').textContent = time;
  $('#headerTime').textContent = time;
  $('.timeline-foot span:first-child').innerHTML = `<b class="small-playhead"></b> ${time}`;
}
function setPlaying(next) {
  isPlaying = next;
  $('#playButton').innerHTML = icon(next ? 'pause' : 'play');
  $('#playButton').setAttribute('aria-label', next ? 'Pause' : 'Play');
  if (next) {
    playTimer = setInterval(() => {
      currentFrame = (currentFrame + 1) % 540;
      updatePlayhead();
    }, 1000 / 30);
  } else clearInterval(playTimer);
}
$('#playButton').addEventListener('click', () => setPlaying(!isPlaying));
$('#stepBack').addEventListener('click', () => { currentFrame = Math.max(0, currentFrame - 1); updatePlayhead(); });
$('#stepForward').addEventListener('click', () => { currentFrame = Math.min(539, currentFrame + 1); updatePlayhead(); });
$('#undoButton').addEventListener('click', () => showToast('Nothing to undo yet'));
$('#redoButton').addEventListener('click', () => showToast('Nothing to redo yet'));
$('#exportButton').addEventListener('click', () => showToast('Export settings will be added next'));
$('#settingsButton').addEventListener('click', () => showToast('Project settings'));
$('#spatialButton').addEventListener('click', () => showToast('3D workspace'));
$('#gridButton').addEventListener('click', () => {
  $('.safe-guides').classList.toggle('visible');
  showToast($('.safe-guides').classList.contains('visible') ? 'Composition guides on' : 'Composition guides off');
});
$('#fullButton').addEventListener('click', event => {
  event.currentTarget.classList.toggle('active');
  showToast(event.currentTarget.classList.contains('active') ? 'Full preview mode' : 'Preview fit to screen');
});
$('#keyframeButton').addEventListener('click', () => {
  const clip = $('.selected-clip') || $('.clip');
  if (!clip.querySelector('.clip-key')) clip.insertAdjacentHTML('beforeend', '<span class="clip-key">◆</span>');
  showToast('Keyframe added at the current frame');
});
$('#fitButton').addEventListener('click', () => showToast('Preview fit to screen'));

function selectLayer(name) {
  $$('.track-label').forEach(label => label.classList.toggle('selected', label.dataset.track === name));
  $$('.clip').forEach(clip => clip.classList.toggle('selected-clip', clip.closest('.track-row')?.dataset.track === name));
}
$('#trackLabels').addEventListener('click', event => {
  const button = event.target.closest('.visibility-toggle, .lock-toggle');
  if (button) {
    event.stopPropagation();
    const label = button.closest('.track-label');
    const name = label.dataset.track;
    if (button.classList.contains('visibility-toggle')) {
      if (hiddenTracks.has(name)) hiddenTracks.delete(name); else hiddenTracks.add(name);
      button.innerHTML = icon(hiddenTracks.has(name) ? 'eye-off' : 'eye');
      const row = $(`.track-row[data-track="${CSS.escape(name)}"]`);
      if (row) row.style.opacity = hiddenTracks.has(name) ? '.35' : '1';
      showToast(hiddenTracks.has(name) ? 'Layer hidden' : 'Layer visible');
    } else {
      if (lockedTracks.has(name)) lockedTracks.delete(name); else lockedTracks.add(name);
      button.style.color = lockedTracks.has(name) ? 'var(--blue)' : '';
      showToast(lockedTracks.has(name) ? 'Layer locked' : 'Layer unlocked');
    }
    return;
  }
  const label = event.target.closest('.track-label');
  if (label) selectLayer(label.dataset.track);
});
$('#tracksCanvas').addEventListener('click', event => {
  const row = event.target.closest('.track-row');
  if (row) selectLayer(row.dataset.track);
});

const backdrop = $('#modalBackdrop');
function openLayerSheet() { backdrop.classList.add('open'); backdrop.setAttribute('aria-hidden', 'false'); }
function closeLayerSheet() { backdrop.classList.remove('open'); backdrop.setAttribute('aria-hidden', 'true'); }
$('#addLayer').addEventListener('click', openLayerSheet);
$('#layersButton').addEventListener('click', openLayerSheet);
$('#closeModal').addEventListener('click', closeLayerSheet);
backdrop.addEventListener('click', event => { if (event.target === backdrop) closeLayerSheet(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeLayerSheet(); });

function addTrack(type) {
  layerNumber += 1;
  const kind = type === 'Text' ? 'Text' : ['Audio', 'Music'].includes(type) ? 'Audio' : type;
  const trackName = type === 'Text' ? `Title ${layerNumber - 2}` : `${type} ${layerNumber - 2}`;
  const kindClass = kind === 'Text' ? 'text-kind' : kind === 'Audio' ? 'audio-kind' : 'video-kind';
  const kindSymbol = kind === 'Text' ? 'T' : kind === 'Audio' ? icon('wave') : type === '3D' ? icon('cube') : type === 'Shape' || type === 'Vector shape' ? icon('triangle') : '◇';
  $('#trackLabels').insertAdjacentHTML('beforeend', `<div class="track-label" data-track="${trackName}"><button class="visibility-toggle" aria-label="Toggle visibility">${icon('eye')}</button><span class="track-kind ${kindClass}">${kindSymbol}</span><span class="track-name">${trackName}</span><button class="lock-toggle" aria-label="Lock layer">${icon('lock')}</button></div>`);
  const clipClass = kind === 'Text' ? 'text-clip' : kind === 'Audio' ? 'audio-clip' : 'video-clip';
  const clipTitle = type === 'Text' ? 'New text' : type === 'Media' ? 'New media' : type;
  $('#tracksCanvas').insertAdjacentHTML('beforeend', `<div class="track-row" data-track="${trackName}"><div class="clip ${clipClass}" style="left:12%;width:38%"><span class="clip-grip"></span><span class="clip-icon">${kind === 'Text' ? 'T' : '◇'}</span><span class="clip-title">${clipTitle}</span><span class="clip-grip end"></span></div></div>`);
  $('#layerCount').textContent = `${layerNumber} layers`;
  selectLayer(trackName);
  showToast(`${type} layer added`);
}
$$('.add-option').forEach(option => option.addEventListener('click', () => {
  const type = option.dataset.type;
  closeLayerSheet();
  addTrack(type === 'Video' ? 'Media' : type);
}));
$$('.creation-tool').forEach(tool => tool.addEventListener('click', () => {
  const type = tool.dataset.type;
  if (type === 'Media') { openLayerSheet(); return; }
  if (type === 'Mask' || type === 'Effects' || type === 'Motion' || type === 'Group') {
    showToast(`${type} tool selected`);
    return;
  }
  addTrack(type);
}));

$('#zoomIn').addEventListener('click', () => setZoom(Math.min(160, zoom + 20)));
$('#zoomOut').addEventListener('click', () => setZoom(Math.max(60, zoom - 20)));
function setZoom(value) {
  zoom = value;
  $('#zoomValue').textContent = `${zoom}%`;
  const canvas = $('#tracksCanvas');
  const width = 630 * (zoom / 100);
  canvas.style.width = `${width}px`;
  canvas.style.minWidth = `${width}px`;
  canvas.style.backgroundSize = `${46 * (zoom / 100)}px 40px`;
}
let scrubbing = false;
const playheadHandle = $('#playheadHandle');
playheadHandle.addEventListener('pointerdown', event => {
  event.preventDefault();
  event.stopPropagation();
  scrubbing = true;
  playheadHandle.setPointerCapture(event.pointerId);
  scrubAt(event.clientX);
});
playheadHandle.addEventListener('pointermove', event => { if (scrubbing) scrubAt(event.clientX); });
playheadHandle.addEventListener('pointerup', () => { scrubbing = false; });
playheadHandle.addEventListener('pointercancel', () => { scrubbing = false; });
playheadHandle.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    currentFrame = Math.max(0, Math.min(539, currentFrame + (event.key === 'ArrowRight' ? 1 : -1)));
    updatePlayhead();
  }
});
$('#tracksScroll').addEventListener('pointerdown', event => {
  if (event.target.closest('.clip, #playheadHandle')) return;
  scrubbing = true;
  $('#tracksScroll').setPointerCapture(event.pointerId);
  scrubAt(event.clientX);
});
$('#tracksScroll').addEventListener('pointermove', event => { if (scrubbing) scrubAt(event.clientX); });
$('#tracksScroll').addEventListener('pointerup', () => { scrubbing = false; });
$('#tracksScroll').addEventListener('pointercancel', () => { scrubbing = false; });
function scrubAt(clientX) {
  const bounds = $('#tracksScroll').getBoundingClientRect();
  const x = clientX - bounds.left + $('#tracksScroll').scrollLeft;
  const ratio = Math.max(0, Math.min(1, x / $('#tracksCanvas').scrollWidth));
  currentFrame = Math.round(ratio * 539);
  playheadPosition = ratio * 100;
  updatePlayhead();
}
updatePlayhead();
