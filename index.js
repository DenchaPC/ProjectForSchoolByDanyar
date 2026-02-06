    document.addEventListener('DOMContentLoaded', function() {
    const API_KEY = "b63aa175-1b21-4150-9ea3-9d3c2e814837";
    const API_URL_POPULAR = "https://kinopoiskapiunofficial.tech/api/v2.2/films/collections?type=TOP_POPULAR_ALL&page=";
    const API_URL_SEARCH = "https://kinopoiskapiunofficial.tech/api/v2.1/films/search-by-keyword?keyword=";
    const API_URL_MOVIE_DETAILS = "https://kinopoiskapiunofficial.tech/api/v2.2/films/";

    const modal = document.getElementById("modal");
    const modalContent = document.querySelector(".modal_content");
    const modalBody = document.querySelector(".modal_body");
    const closeBtn = document.querySelector(".modal_close");
    const moviesEl = document.querySelector(".movies");
    const searchForm = document.querySelector(".header_form");
    const searchInput = document.querySelector(".header_search");
    const loadingEl = document.getElementById("loading");

    let currentPage = 1;
    let isLoading = false;
    let hasMore = true;
    let currentSearchQuery = '';

    function init() {
        loadMovies();
        setupEventListeners();
    }

    function setupEventListeners() {
        window.addEventListener('scroll', handleScroll);
        searchForm.addEventListener("submit", handleSearch);
        closeBtn.addEventListener('click', closeModal);
        window.addEventListener('click', outsideModalClick);
    }

    async function loadMovies() {
        if (isLoading || !hasMore) return;
        
        isLoading = true;
        loadingEl.style.display = 'block';

        try {
            const url = currentSearchQuery 
                ? `${API_URL_SEARCH}${encodeURIComponent(currentSearchQuery)}&page=${currentPage}`
                : `${API_URL_POPULAR}${currentPage}`;

            const resp = await fetch(url, {
                headers: {
                    "Content-Type": "application/json",
                    "X-API-KEY": API_KEY,
                },
            });
            
            if (!resp.ok) throw new Error(`Ошибка: ${resp.status}`);
            
            const respData = await resp.json();
            const newMovies = respData.items || respData.films || [];
            
            if (newMovies.length === 0) {
                hasMore = false;
                if (currentPage === 1) {
                    moviesEl.innerHTML = '<p>Фильмы не найдены</p>';
                }
            } else {
                renderMovies(newMovies);
                currentPage++;
            }
        } catch (error) {
            console.error("Ошибка при загрузке:", error);
            moviesEl.innerHTML = '<p>Ошибка загрузки данных</p>';
        } finally {
            isLoading = false;
            loadingEl.style.display = 'none';
        }
    }

    function renderMovies(movies) {
        const moviesHTML = movies.map(movie => `
            <div class="movie" data-id="${movie.filmId || movie.kinopoiskId}">
                <div class="movie_cover_inner">
                    <img src="${movie.posterUrlPreview || 'https://via.placeholder.com/200x300'}" 
                        class="movie_cover" 
                        alt="${movie.nameRu || movie.nameEn || 'Без названия'}"
                        loading="lazy">
                    <div class="movie_cover_darkened"></div>
                </div>
                <div class="movie_info">
                    <div class="movie_title">${movie.nameRu || movie.nameEn || "Без названия"}</div>
                    <div class="movie_category">${movie.genres?.map(genre => genre.genre).join(", ") || "Жанр не указан"}</div>
                    ${(movie.rating || movie.ratingKinopoisk) ? `
                        <div class="movie_average movie_average_${getClassByRate(movie.rating || movie.ratingKinopoisk)}">
                            ${movie.rating || movie.ratingKinopoisk}
                        </div>
                    ` : ""}
                </div>
            </div>
        `).join("");

        moviesEl.insertAdjacentHTML('beforeend', moviesHTML);
        setupMovieClickHandlers();
    }

    function handleScroll() {
        const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
        if (scrollTop + clientHeight >= scrollHeight - 500 && !isLoading) {
            loadMovies();
        }
    }

    function handleSearch(e) {
        e.preventDefault();
        const searchValue = searchInput.value.trim();
        
        if (searchValue !== currentSearchQuery) {
            currentSearchQuery = searchValue;
            currentPage = 1;
            hasMore = true;
            moviesEl.innerHTML = '';
            loadMovies();
        }
    }

    async function showMovieDetails(movieId) {
        try {
            const resp = await fetch(`${API_URL_MOVIE_DETAILS}${movieId}`, {
                headers: {
                    "Content-Type": "application/json",
                    "X-API-KEY": API_KEY,
                },
            });
            
            if (!resp.ok) throw new Error(`Ошибка: ${resp.status}`);
            
            const movieData = await resp.json();
            
            modalBody.innerHTML = `
                <div class="modal_poster">
                    <img src="${movieData.posterUrl || movieData.posterUrlPreview || 'https://via.placeholder.com/300x450'}" 
                        alt="${movieData.nameRu || movieData.nameEn || 'Без названия'}">
                </div>
                <div class="modal_info">
                    <h2>${movieData.nameRu || movieData.nameEn || "Без названия"}</h2>
                    <p><strong>Год:</strong> ${movieData.year || "Не указан"}</p>
                    <p><strong>Страна:</strong> ${movieData.countries?.map(c => c.country).join(", ") || "Не указана"}</p>
                    <p><strong>Жанр:</strong> ${movieData.genres?.map(g => g.genre).join(", ") || "Не указан"}</p>
                    <p><strong>Рейтинг:</strong> ${movieData.ratingKinopoisk || movieData.rating || "Нет оценки"}</p>
                    <p><strong>Описание:</strong> ${movieData.description || "Описание отсутствует"}</p>
                </div>
            `;
            
            modal.style.display = "block";
        } catch (error) {
            console.error("Ошибка при загрузке деталей фильма:", error);
            modalBody.innerHTML = `<p>Ошибка при загрузке информации о фильме: ${error.message}</p>`;
            modal.style.display = "block";
        }
    }

    function closeModal() {
        modal.style.display = "none";
    }

    function outsideModalClick(e) {
        if (e.target === modal) {
            closeModal();
        }
    }

    function setupMovieClickHandlers() {
        document.querySelectorAll('.movie').forEach(movie => {
            movie.addEventListener('click', function() {
                const movieId = this.getAttribute('data-id');
                showMovieDetails(movieId);
            });
        });
    }

    function getClassByRate(vote) {
        if (vote >= 7) return "green";
        if (vote > 5) return "orange";
        return "red";
    }

    init();
});