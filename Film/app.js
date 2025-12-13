// ...existing code...
/* Simple, clear JavaScript for beginners
   - basic rendering, filter, search, sort
   - simple modal with trailer play
   - small booking stub
*/

var movies = [
  { id: 1, title: 'Shadow City', genres: ['Action','Thriller'], length: 134, rating: 'PG-13', lang: 'EN', poster: 'https://source.unsplash.com/800x1200/?movie,poster,night,1', trailer: 'https://www.youtube.com/embed/dQw4w9WgXcQ', desc: 'A high-octane chase.' },
  { id: 2, title: 'Eternal Love', genres: ['Romance','Drama'], length: 112, rating: 'PG', lang: 'EN', poster: 'https://source.unsplash.com/800x1200/?romance,poster,2', trailer: 'https://www.youtube.com/embed/dQw4w9WgXcQ', desc: 'A soulful love story.' },
  { id: 3, title: 'Orbit', genres: ['Sci-Fi'], length: 148, rating: 'PG-13', lang: 'EN', poster: 'https://source.unsplash.com/800x1200/?science,fiction,poster,3', trailer: 'https://www.youtube.com/embed/dQw4w9WgXcQ', desc: 'A space adventure.' },
  { id: 4, title: 'Laugh Track', genres: ['Comedy'], length: 98, rating: 'PG', lang: 'EN', poster: 'https://source.unsplash.com/800x1200/?comedy,poster,4', trailer: 'https://www.youtube.com/embed/dQw4w9WgXcQ', desc: 'A fun comedy.' },
  { id: 5, title: 'Glass Skies', genres: ['Drama','Sci-Fi'], length: 130, rating: 'R', lang: 'EN', poster: 'https://source.unsplash.com/800x1200/?city,skyline,poster,5', trailer: 'https://www.youtube.com/embed/dQw4w9WgXcQ', desc: 'Thoughtful sci-fi.' }
];

var moviesGrid = document.getElementById('moviesGrid');
var cats = Array.prototype.slice.call(document.querySelectorAll('.cat'));
var searchInput = document.getElementById('globalSearch');
var sortSelect = document.getElementById('sortSelect');
var resultCount = document.getElementById('resultCount');
var heroPoster = document.getElementById('heroPoster');

if (movies[0] && heroPoster) {
  heroPoster.style.backgroundImage = "url('" + movies[0].poster + "')";
}

function renderMovies(list) {
  moviesGrid.innerHTML = '';
  resultCount.textContent = list.length;
  if (!list.length) {
    moviesGrid.innerHTML = '<div class="card" style="padding:20px">No results</div>';
    return;
  }
  for (var i = 0; i < list.length; i++) {
    var m = list[i];
    var card = document.createElement('article');
    card.className = 'card-movie';
    card.innerHTML =
      '<div class="poster" style="background-image:url(\'' + m.poster + '\')"></div>' +
      '<div class="movie-title">' + m.title + '</div>' +
      '<div class="movie-meta">' + m.genres.join(' • ') + ' • ' + m.length + ' min</div>' +
      '<div class="movie-actions">' +
        '<button class="btn" data-action="details" data-id="' + m.id + '">Details</button> ' +
        '<button class="btn primary" data-action="book" data-id="' + m.id + '">Book</button>' +
      '</div>';
    moviesGrid.appendChild(card);
  }
}


function getActiveGenre() {
  var a = document.querySelector('.cat.active');
  return a ? a.getAttribute('data-genre') : '';
}

function currentList() {
  var q = (searchInput.value || '').trim().toLowerCase();
  var genre = getActiveGenre();
  var list = movies.slice();

  if (genre) {
    list = list.filter(function(m){ return m.genres.indexOf(genre) !== -1; });
  }
  if (q) {
    list = list.filter(function(m){
      var text = (m.title + ' ' + m.genres.join(' ') + ' ' + (m.desc||'')).toLowerCase();
      return text.indexOf(q) !== -1;
    });
  }

  var sort = sortSelect.value;
  if (sort === 'short') {
    list.sort(function(a,b){ return a.length - b.length; });
  } else if (sort === 'alpha') {
    list.sort(function(a,b){ return a.title.localeCompare(b.title); });
  }

  return list;
}

function applyAndRender() { renderMovies(currentList()); }

cats.forEach(function(btn){
  btn.addEventListener('click', function(){
    cats.forEach(function(c){ c.classList.remove('active'); });
    btn.classList.add('active');
    applyAndRender();
  });
});

searchInput.addEventListener('input', debounce(applyAndRender, 200));
sortSelect.addEventListener('change', applyAndRender);


renderMovies(movies);

document.body.addEventListener('click', function(e){
  var btn = e.target.closest ? e.target.closest('button') : null;
  if (!btn) return;
  var action = btn.dataset.action;
  var id = btn.dataset.id;
  if (action === 'details' && id) {
    var movie = movies.find(function(x){ return x.id == id; });
    openModal(movie);
  }
  if (action === 'book' && id) {
    var movie = movies.find(function(x){ return x.id == id; });
    openBooking(movie);
  }
  if (btn.id === 'watchPromo') openModal(movies[0]);
  if (btn.id === 'bookNow') openBooking(movies[0]);
});


function openModal(movie) {
  if (!movie) return;
  var tpl = document.getElementById('modal-template').content.cloneNode(true);
  var backdrop = tpl.querySelector('.modal-backdrop');

  backdrop.querySelector('#modalTitle').textContent = movie.title;
  backdrop.querySelector('#modalGenres').textContent = movie.genres.join(' • ');
  backdrop.querySelector('#modalDesc').textContent = movie.desc;
  backdrop.querySelector('#modalLength').textContent = movie.length;
  backdrop.querySelector('#modalRating').textContent = movie.rating;
  backdrop.querySelector('#modalLang').textContent = movie.lang;
  backdrop.querySelector('#modalPoster').style.backgroundImage = "url('" + movie.poster + "')";

  var closeBtn = backdrop.querySelector('[data-close]');
  var playBtn = backdrop.querySelector('#playTrailer');
  var trailerWrap = backdrop.querySelector('#trailerWrap');
  var iframe = backdrop.querySelector('#trailerIframe');

  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', function(ev){ if (ev.target === backdrop) closeModal(); });

  playBtn.addEventListener('click', function(){
    trailerWrap.hidden = false;
    iframe.src = movie.trailer + '?autoplay=1';
  });

  document.body.appendChild(backdrop);
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  var nodes = document.querySelectorAll('.modal-backdrop');
  for (var i=0;i<nodes.length;i++) nodes[i].remove();
  var ifr = document.querySelectorAll('iframe');
  for (var j=0;j<ifr.length;j++) ifr[j].src = '';
  document.body.style.overflow = '';
}

document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeModal(); });


function openBooking(movie) {
  if (!movie) return;
  alert('Booking demo for: ' + movie.title);
}

function debounce(fn, wait) {
  var t;
  return function(){
    var args = arguments;
    clearTimeout(t);
    t = setTimeout(function(){ fn.apply(null, args); }, wait);
  };
}
// ...existing code...