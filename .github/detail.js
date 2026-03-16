const params = new URLSearchParams(window.location.search);
const id = params.get("id");
 
let genreMap = {};
 
fetch("https://api.themoviedb.org/3/genre/movie/list?api_key=9362fa9763b49006fcaf235fc3a74ae5")
    .then(res => res.json())
    .then(data => {
 
        data.genres.forEach(genre => {
            genreMap[genre.id] = genre.name;
        });
 
        loadMovies();
    });
 
function loadMovies() {
 
    fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=9362fa9763b49006fcaf235fc3a74ae5`)
        .then(res => res.json())
        .then(movie => {
 
            fetch(`https://api.themoviedb.org/3/movie/${id}/release_dates?api_key=9362fa9763b49006fcaf235fc3a74ae5`)
                .then(res => res.json())
                .then(data => {
 
                    let rating = "N/A";
 
                    const usRelease = data.results.find(r => r.iso_3166_1 === "US");
 
                    if (usRelease && usRelease.release_dates.length > 0) {
                        rating = usRelease.release_dates[0].certification || "N/A";
                    }
 
                    const genres = movie.genres.map(g => g.name).join(", ");
 
                    fetch(`https://api.themoviedb.org/3/movie/${id}/credits?api_key=9362fa9763b49006fcaf235fc3a74ae5`)
                        .then(res => res.json())
                        .then(credits => {
                            const topCast = credits.cast.slice(0, 8);
                            const castHtml = topCast.length > 0
                                ? topCast.map(member => {
                                    const profile = member.profile_path
                                        ? `https://image.tmdb.org/t/p/w185${member.profile_path}`
                                        : "https://via.placeholder.com/185x278?text=No+Photo";
                                    return `
                                        <div class="cast-member">
                                            <img src="${profile}" alt="${member.name}">
                                            <p>${member.name}</p>
                                            <p class="character">${member.character || ""}</p>
                                        </div>
                                    `;
                                }).join("")
                                : `<p>N/A</p>`;
 
                            const listitem = document.createElement("div");
 
                            listitem.innerHTML = `
                            <div class="items">
                                <img src="https://image.tmdb.org/t/p/w300${movie.poster_path}">
                                <h2>${movie.title}</h2>
                                <p><i class="fa-solid fa-star"></i> ${movie.vote_average.toFixed(1)}/10 IMDb</p>
                                <p>${genres}</p>
                                <p>${movie.runtime} min</p>
                                <p>${movie.original_language}</p>
                                <p>Age rating: ${rating}</p>
                                <p>${movie.overview}</p>
                                <h3>Top Cast</h3>
                                <div class="cast-list">${castHtml}</div>
                            </div>
                            `;
 
                            document.body.appendChild(listitem);
                        });
 
                });
        });
}