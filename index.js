
let API_KEY = 'dcea1fd7b3e65d34387ad6de7ef9cc5e' 

let tokenTop = `https://api.themoviedb.org/3/movie/top_rated?api_key=${API_KEY}`; 
let tokenPopular = `https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}`;
let tokenUpComing = `https://api.themoviedb.org/3/movie/upcoming?api_key=${API_KEY}`;

const appendDiv = document.querySelector(".append");
const btns = document.querySelectorAll(".btns");
const next = document.querySelector(".next");
const prev = document.querySelector(".prev");
const title = document.querySelector(".title");
const searchInput = document.getElementById("search");
const minInput = document.getElementById("min");
const maxInput = document.getElementById("max");

let page = +window.localStorage.getItem("title") || 1;
let movieType = "top_rated";

async function getMovies(movieType, page) {
    appendDiv.innerHTML = "";
    let api = movieType == "top_rated" ? tokenTop : movieType == "popular" ? tokenPopular : tokenUpComing;
    let movies = await axios.get(`${api}&page=${page}`);
    movies = movies.data.results;

    for (const movie of movies) {
        appendDiv.innerHTML += `<div class="movie">
            <img src="https://image.tmdb.org/t/p/w500/${movie.backdrop_path}" alt="${movie.title}">
            <div class="movie-info">
                <h3>${movie.title}</h3>
                <span class="orange">${movie.vote_average}</span>
            </div>
            <span class="date">${movie.release_date}</span> 
        </div>`;
    }
}


for (const btn of btns) {
    btn.addEventListener("click", (e) => {
        movieType = e.target.value;
        page = 1;
        title.textContent = page;
        window.localStorage.setItem("title", page);
        getMovies(movieType, page);
    });
}

next.addEventListener("click", () => {
    page = +window.localStorage.getItem("title") || 1;
    page++;
    title.textContent = page;
    getMovies(movieType, page);
    window.localStorage.setItem("title", page);
});

prev.addEventListener("click", () => {
    page = +window.localStorage.getItem("title");
    if (page == 1) {
        prev.setAttribute("disabled", "");
    }
    page--;
    getMovies(movieType, page);
    title.textContent = page;
    window.localStorage.setItem("title", page);
});

searchInput.addEventListener("input", async () => {
    const searchQuery = searchInput.value.trim();
    const minScore = minInput.value ? parseFloat(minInput.value) : 0;
    const maxScore = maxInput.value ? parseFloat(maxInput.value) : 10;

    if (!searchQuery) {
        getMovies(movieType, 1);
        return;
    }

    appendDiv.innerHTML = "";
    const searchUrl = `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(searchQuery)}`;
    
    try {
        let movies = await axios.get(searchUrl);
        movies = movies.data.results;
        movies = movies.filter(movie => movie.vote_average >= minScore && movie.vote_average <= maxScore);

        if (movies.length === 0) {
            appendDiv.innerHTML = "<p>No movies found</p>";
            return;
        }

        for (const movie of movies) {
            appendDiv.innerHTML += `<div class="movie">
                <img src="https://image.tmdb.org/t/p/w500/${movie.backdrop_path}" alt="${movie.title}">
                <div class="movie-info">
                    <h3>${movie.title}</h3>
                    <span class="orange">${movie.vote_average}</span>
                </div>
                <span class="date">${movie.release_date}</span> 
            </div>`;
        }
    } catch (error) {
        console.error("Search error:", error);
    }
});

getMovies(movieType, page);