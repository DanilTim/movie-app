const API_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIwMGM5ZGVhMmRkMDg0YWQyOTE2ODRhOWJkNTZkYWY5NiIsIm5iZiI6MTc3OTI2NzIwMi4wNSwic3ViIjoiNmEwZDc2ODI1NzYwY2ZkYTQxZjhkZjJlIiwic2NvcGVzIjpbImFwaV9yZWFkIl0sInZlcnNpb24iOjF9.8nJYX3WbjLQ3R55D7s9hH0h8bH_zY4haQNnIsc1PjZI';
const API_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let showingFavorites = false;

// Элементы
const searchInput = document.getElementById('search-input');
const searchBtn   = document.getElementById('search-btn');
const moviesGrid  = document.getElementById('movies-grid');
const empty       = document.getElementById('empty');
const favBtn      = document.getElementById('favorites-btn');

// Обработчики
searchBtn.addEventListener('click', searchMovies);
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') searchMovies();
});

favBtn.addEventListener('click', () => {
  showingFavorites = !showingFavorites;
  favBtn.textContent = showingFavorites ? '🔍 Поиск' : '⭐ Избранное';
  if (showingFavorites) renderMovies(favorites);
  else { moviesGrid.innerHTML = ''; empty.classList.remove('hidden'); }
});

// Поиск фильмов
async function searchMovies() {
  const query = searchInput.value.trim();
  if (!query) return;
  showingFavorites = false;
  favBtn.textContent = '⭐ Избранное';

  try {
    const res  = await fetch(
      `${API_URL}/search/movie?query=${query}&language=ru-RU&page=1`,
      { headers: { Authorization: `Bearer ${API_TOKEN}` } }
    );
    const data = await res.json();

    if (data.results.length === 0) {
      empty.textContent = 'Фильмы не найдены 😕';
      empty.classList.remove('hidden');
      moviesGrid.innerHTML = '';
    } else {
      empty.classList.add('hidden');
      renderMovies(data.results);
    }
  } catch (err) {
    console.error(err);
  }
}

// Отрисовка карточек
function renderMovies(movies) {
  moviesGrid.innerHTML = movies.map(movie => {
    const isFav = favorites.some(f => f.id === movie.id);
    const poster = movie.poster_path
      ? `<img src="${IMG_URL}${movie.poster_path}" alt="${movie.title}">`
      : `<div class="no-poster">🎬</div>`;
    const year = movie.release_date
      ? movie.release_date.slice(0, 4)
      : '—';
    const rating = movie.vote_average
      ? movie.vote_average.toFixed(1)
      : '—';

    return `
      <div class="movie-card">
        ${poster}
        <div class="card-info">
          <div class="card-title">${movie.title}</div>
          <div class="card-bottom">
            <span class="card-year">${year}</span>
            <span class="card-rating">⭐ ${rating}</span>
            <button class="fav-btn" onclick="toggleFav(${movie.id}, event)">
              ${isFav ? '❤️' : '🤍'}
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Избранное
function toggleFav(id, event) {
  event.stopPropagation();
  const movie = [...favorites];
  const exists = favorites.some(f => f.id === id);

  if (exists) {
    favorites = favorites.filter(f => f.id !== id);
  } else {
    // Ищем фильм в текущей сетке по id
    const cards = moviesGrid.querySelectorAll('.movie-card');
    // Сохраняем базовые данные
    favorites.push({ id });
  }

  localStorage.setItem('favorites', JSON.stringify(favorites));

  // Перерисовываем кнопку
  event.target.textContent = exists ? '🤍' : '❤️';
}