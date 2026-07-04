

import { WEATHER_API_KEY, MOVIE_API_KEY } from './api.js';

const navButtons = document.querySelectorAll('.nav-btn');
const tabSections = document.querySelectorAll('.tab-content');
const liveDateEl = document.getElementById('liveDate');
const cardWeatherLink = document.getElementById('cardWeatherLink');
const cardMoviesLink = document.getElementById('cardMoviesLink');
const cityInput = document.getElementById('cityInput');
const weatherBtn = document.getElementById('weatherBtn');
const weatherResult = document.getElementById('weatherResult');
const movieInput = document.getElementById('movieInput');
const movieBtn = document.getElementById('movieBtn');
const movieResult = document.getElementById('movieResult');

const updateLiveDate = () => {
    if (!liveDateEl) return;
    const options = { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    const today = new Date();
    liveDateEl.textContent = today.toLocaleDateString('en-US', options);
};


updateLiveDate();
setInterval(updateLiveDate, 60000);

const switchTab = (tabName) => {
   
    navButtons.forEach(btn => {
        if (btn.getAttribute('data-tab') === tabName) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

   
    tabSections.forEach(section => {
        if (section.id === `${tabName}Section`) {
            section.classList.add('active');
            
         
            if (tabName === 'weather') cityInput.focus();
            if (tabName === 'movies') movieInput.focus();
        } else {
            section.classList.remove('active');
        }
    });
};


const getSkeletonLoader = () => `
    <div class="skeleton-card">
        <div class="skeleton-line skeleton-title"></div>
        <div class="skeleton-line skeleton-content-large"></div>
        <div class="skeleton-line skeleton-content-small"></div>
    </div>
`;


const getErrorCard = (title, message) => `
    <div class="error-card">
        <span>⚠</span>
        <h4>${title}</h4>
        <p>${message}</p>
    </div>
`;


const handleWeatherSearch = async () => {
    const city = cityInput.value.trim();
    if (!city) {
        weatherResult.innerHTML = getErrorCard("Input Required", "Please enter a valid city name to lookup details.");
        return;
    }

    
    weatherResult.innerHTML = getSkeletonLoader();

    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${WEATHER_API_KEY}&units=metric`
        );
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'City meteorological data not resolved');
        }

        const { main: { temp, humidity, feels_like }, weather, wind: { speed } } = data;
        const condition = weather[0].description;
        const iconCode = weather[0].icon;

        weatherResult.innerHTML = `
            <div class="weather-display-card">
                <div class="weather-header">
                    <div class="weather-title-area">
                        <h3>Weather in ${data.name}, ${data.sys.country}</h3>
                        <span class="weather-condition-desc">
                            <span class="pulse-indicator">•</span> ${condition}
                        </span>
                    </div>
                    <div class="weather-main-icon">
                        <img src="https://openweathermap.org/img/wn/${iconCode}@2x.png" alt="${condition}" onerror="this.style.display='none'">
                    </div>
                </div>
                <div class="weather-grid-metrics">
                    <div class="metric-pill-card temp-metric">
                        <span class="metric-label">Temperature</span>
                        <span class="metric-value">${Math.round(temp)}°C</span>
                    </div>
                    <div class="metric-pill-card">
                        <span class="metric-label">Feels Like</span>
                        <span class="metric-value">${Math.round(feels_like)}°C</span>
                    </div>
                    <div class="metric-pill-card">
                        <span class="metric-label">Humidity</span>
                        <span class="metric-value">${humidity}%</span>
                    </div>
                    <div class="metric-pill-card wind-metric">
                        <span class="metric-label">Wind Speed</span>
                        <span class="metric-value">${speed} m/s</span>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        weatherResult.innerHTML = getErrorCard("City Not Found", error.message);
    }
};


const handleMovieSearch = async () => {
    const title = movieInput.value.trim();
    if (!title) {
        movieResult.innerHTML = getErrorCard("Input Required", "Please specify a movie title to search for.");
        return;
    }


    movieResult.innerHTML = getSkeletonLoader();

    try {
        const response = await fetch(`https://www.omdbapi.com/?t=${encodeURIComponent(title)}&apikey=${MOVIE_API_KEY}`);
        const data = await response.json();

        if (data.Response === "False") {
            throw new Error(data.Error || "Movie lookup failed.");
        }

        const { Title, Year, imdbRating, Poster, Plot, Genre, Director, Released } = data;


        const genrePills = Genre.split(',').map(genre => `<span class="meta-badge genre-pill">${genre.trim()}</span>`).join('');

        movieResult.innerHTML = `
            <div class="movie-display-card">
                ${Poster !== "N/A" ? `
                    <div class="movie-poster-container">
                        <img src="${Poster}" alt="${Title} Poster" class="movie-display-poster">
                    </div>
                ` : ''}
                <div class="movie-details">
                    <h3>${Title}</h3>
                    <div class="movie-meta-row">
                        <span class="meta-badge">${Year}</span>
                        <span class="meta-badge rating-badge">★ ${imdbRating} IMDB</span>
                        <span class="meta-badge">${Released}</span>
                    </div>
                    <div class="movie-meta-row">
                        ${genrePills}
                    </div>
                    <p class="movie-plot">
                        <strong>Director:</strong> ${Director}<br><br>
                        <strong>Plot:</strong> ${Plot}
                    </p>
                </div>
            </div>
        `;
    } catch (error) {
        movieResult.innerHTML = getErrorCard("Lookup Failed", error.message);
    }
};


navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        switchTab(tab);
    });
});

if (cardWeatherLink) cardWeatherLink.addEventListener('click', () => switchTab('weather'));
if (cardMoviesLink) cardMoviesLink.addEventListener('click', () => switchTab('movies'));


weatherBtn.addEventListener('click', handleWeatherSearch);
movieBtn.addEventListener('click', handleMovieSearch);


cityInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') handleWeatherSearch();
});

movieInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') handleMovieSearch();
});