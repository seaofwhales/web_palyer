
const tracksList = document.getElementById('tracks');
const audio = document.getElementById('audio');
const coverImg = document.getElementById('cover');
const titleEl = document.getElementById('title');
const artistEl = document.getElementById('artist');
const playBtn = document.getElementById('play');
const pauseBtn = document.getElementById('pause');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const volumeEl = document.getElementById('volume');
const progressEl = document.getElementById('progress');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const toggleReorderBtn = document.getElementById('toggle-reorder');

let currentIndex = -1;
let tracks = Array.from(document.querySelectorAll('.track'));
let reorderMode = false;


function fmtTime(sec){
  if (isNaN(sec) || !isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2,'0')}`;
}


function selectTrackByElement(el){
  const idx = tracks.indexOf(el);
  if (idx === -1) return;
  currentIndex = idx;
  const data = el.dataset;
  audio.src = data.src;
  coverImg.src = data.cover || '';
  titleEl.textContent = data.title || 'Без названия';
  artistEl.textContent = data.artist || '-';

  tracks.forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  audio.play().catch(()=>{});
}


function playIndex(index){
  if (index < 0 || index >= tracks.length) return;
  selectTrackByElement(tracks[index]);
}
function playNext(){
  const next = (currentIndex + 1) % tracks.length;
  playIndex(next);
}
function playPrev(){
  const prev = (currentIndex - 1 + tracks.length) % tracks.length;
  playIndex(prev);
}


playBtn.addEventListener('click', ()=> audio.play());
pauseBtn.addEventListener('click', ()=> audio.pause());
nextBtn.addEventListener('click', playNext);
prevBtn.addEventListener('click', playPrev);


volumeEl.addEventListener('input', e => {
  audio.volume = parseFloat(e.target.value);
});


audio.addEventListener('timeupdate', ()=>{
  progressEl.max = audio.duration || 0;
  progressEl.value = audio.currentTime || 0;
  currentTimeEl.textContent = fmtTime(audio.currentTime);
  durationEl.textContent = fmtTime(audio.duration);
});
progressEl.addEventListener('input', e => {
  audio.currentTime = parseFloat(e.target.value);
});


audio.addEventListener('ended', playNext);


tracks.forEach(item => {
  item.addEventListener('click', (e)=>{
    if (reorderMode) return; 
    selectTrackByElement(item);
  });
});


toggleReorderBtn.addEventListener('click', ()=>{
  reorderMode = !reorderMode;
  toggleReorderBtn.textContent = reorderMode ? 'Отключить перемещение' : 'Перемещать треки';
  tracks.forEach(t => t.draggable = reorderMode);
});


let dragSrcEl = null;
function handleDragStart(e){
  dragSrcEl = this;
  this.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  try { e.dataTransfer.setData('text/plain', 'drag'); } catch(e){}
}
function handleDragOver(e){
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  const target = this;
  if (target === dragSrcEl) return;
  const rect = target.getBoundingClientRect();
  const offset = e.clientY - rect.top;
  const mid = rect.height / 2;
  if (offset > mid){
    target.parentNode.insertBefore(dragSrcEl, target.nextSibling);
  } else {
    target.parentNode.insertBefore(dragSrcEl, target);
  }

  tracks = Array.from(document.querySelectorAll('.track'));
  refreshTrackIndexes();
}
function handleDragEnd(){
  this.classList.remove('dragging');
  dragSrcEl = null;
  
  tracks = Array.from(document.querySelectorAll('.track'));
  refreshTrackIndexes();
}


function refreshTrackIndexes(){
  tracks.forEach((t, i) => {
    const idxSpan = t.querySelector('.track-index');
    if (idxSpan) idxSpan.textContent = (i+1);
  });
  
  if (currentIndex >= 0){
    const activeEl = document.querySelector('.track.active');
    if (activeEl){
      currentIndex = tracks.indexOf(activeEl);
    } else {
      currentIndex = -1;
    }
  }
}


function attachDragHandlers(){
  tracks.forEach(t=>{
    t.removeEventListener('dragstart', handleDragStart);
    t.removeEventListener('dragover', handleDragOver);
    t.removeEventListener('dragend', handleDragEnd);
    t.addEventListener('dragstart', handleDragStart);
    t.addEventListener('dragover', handleDragOver);
    t.addEventListener('dragend', handleDragEnd);
  });
}
attachDragHandlers();


const observer = new MutationObserver(()=> {
  tracks = Array.from(document.querySelectorAll('.track'));
  attachDragHandlers();
  refreshTrackIndexes();
});
observer.observe(tracksList, {childList:true});


if (tracks.length > 0){
  
  const first = tracks[0];
  coverImg.src = first.dataset.cover || '';
  titleEl.textContent = first.dataset.title || 'Без названия';
  artistEl.textContent = first.dataset.artist || '-';
  audio.src = first.dataset.src || '';
  refreshTrackIndexes();
}


document.addEventListener('keydown', (e)=>{
  if (e.code === 'Space') {
    e.preventDefault();
    if (audio.paused) audio.play(); else audio.pause();
  } else if (e.code === 'ArrowRight') {
    playNext();
  } else if (e.code === 'ArrowLeft') {
    playPrev();
  }
});
