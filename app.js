const api = new URL("https://api." + "tvmaze.com");
api.pathname = ["shows", "51480"].join("/");
api.searchParams.append("embed[]", "episodes");
api.searchParams.append("embed[]", "cast");

const trailer = new URL("https://www." + "youtube-nocookie.com");
trailer.pathname = ["embed", "BhP1eYQ5Pxk"].join("/");
trailer.searchParams.append("mute", "0");
document.querySelector("#trailer").src = trailer.href;

let episodes = [];
let cast = [];
let page = "cast";
let score = 0;


async function loadData() {
    const res = await fetch(api);
    const data = await res.json();


    episodes = data._embedded.episodes.map(function (ep) {
        ep.liked = false;
        return ep;
    });


    const apiCast = data._embedded.cast.map(function (c) {
        return {
            actor: c.person.name,
            character: c.character.name,
            photo: c.person.image ? c.person.image.medium : "",
            votes: 0,
        };
    });

    const extraCharacters = [
        { actor: "Park Yoo-na", character: "Kang Soo-jin (Ju-kyung's Rival)", photo: "", votes: 0 },
        { actor: "Im Se-mi", character: "Lim Hee-kyung (Ju-kyung's Sister)", photo: "", votes: 0 },
        { actor: "Kim Min-gi", character: "Lim Ju-young (Ju-kyung's Brother)", photo: "", votes: 0 },
        { actor: "Kang Min-ah", character: "Choi Soo-ah (Ju-kyung's Best Friend)", photo: "", votes: 0 },
        { actor: "Lee Il-jun", character: "Yoo Tae-hoon (Soo-ah's Boyfriend)", photo: "", votes: 0 },
        { actor: "Yeo Joo-ha", character: "Han Go-woon (Seo-jun's Sister)", photo: "", votes: 0 },
    ];

    cast = apiCast.concat(extraCharacters);
    drawCards();
}


function drawCards() {
    const cards = document.querySelector("#cards");
    const search = document.querySelector("#search").value.toLowerCase();
    cards.innerHTML = "";


    if (page === "cast") {
        const filtered = cast.filter(function (c) {
            return c.actor.toLowerCase().includes(search) || c.character.toLowerCase().includes(search);
        });

        filtered.forEach(function (c) {
            const card = document.createElement("div");
            card.className = "card";
            const imgHtml = c.photo ? `<img src="${c.photo}" alt="${c.actor}" />` : "";
            card.innerHTML = `
        ${imgHtml}
        <strong>${c.character}</strong>
        <p class="muted">Played by ${c.actor}</p>
      `;


            const voteBtn = document.createElement("button");
            voteBtn.textContent = "Vote Favourite (" + c.votes + ")";
            if (c.votes > 0) voteBtn.className = "active";
            voteBtn.onclick = function () {
                c.votes = c.votes + 1;
                drawCards();
            };

            card.append(voteBtn);
            cards.append(card);
        });
        return;
    }


    const filteredEp = episodes.filter(function (ep) {
        return ep.name.toLowerCase().includes(search);
    });

    filteredEp.forEach(function (ep) {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
      <strong>Ep ${ep.number}: ${ep.name}</strong>
      <p class="muted">Aired: ${ep.airdate} (${ep.runtime} min)</p>
    `;


        const detailBtn = document.createElement("button");
        detailBtn.textContent = "Details";
        detailBtn.onclick = function () {
            showDetails(ep);
        };


        const likeBtn = document.createElement("button");
        likeBtn.textContent = ep.liked ? "Liked" : "Like";
        if (ep.liked) likeBtn.className = "active";
        likeBtn.onclick = function () {
            ep.liked = !ep.liked;
            drawCards();
        };

        card.append(detailBtn, likeBtn);
        cards.append(card);
    });
}


function showDetails(ep) {
    const cards = document.querySelector("#cards");
    cards.innerHTML = `
    <div class="card">
      <button id="back-btn">Back to Episodes</button>
      <h2>Episode ${ep.number}: ${ep.name}</h2>
      <p class="muted">Season ${ep.season} | Episode ${ep.number}</p>
      <p>Aired on ${ep.airdate} with a runtime of ${ep.runtime} minutes.</p>
    </div>
  `;

    document.querySelector("#back-btn").onclick = function () {
        drawCards();
    };
}


function playQuiz() {
    const cards = document.querySelector("#cards");
    const answer = cast[Math.floor(Math.random() * cast.length)];

    const wrong = cast
        .filter(function (c) {
            return c.actor !== answer.actor;
        })
        .sort(function () {
            return 0.5 - Math.random();
        })
        .slice(0, 2);

    const choices = [answer, wrong[0], wrong[1]].sort(function () {
        return 0.5 - Math.random();
    });

    const imgHtml = answer.photo ? `<img src="${answer.photo}" alt="Actor" />` : "";

    cards.innerHTML = `
    <div class="card">
      <h2>Cast Quiz (Score: ${score})</h2>
      ${imgHtml}
      <p>Who plays <strong>${answer.character}</strong>?</p>
      <div id="options" class="controls"></div>
      <p id="result"></p>
      <button id="next">Next Question</button>
    </div>
  `;

    choices.forEach(function (c) {
        const btn = document.createElement("button");
        btn.textContent = c.actor;
        btn.onclick = function () {
            if (c.actor === answer.actor) {
                score = score + 1;
                document.querySelector("#result").textContent = "Correct!";
            } else {
                document.querySelector("#result").textContent = "Wrong! It was " + answer.actor;
            }
        };
        document.querySelector("#options").append(btn);
    });

    document.querySelector("#next").onclick = playQuiz;
}


document.querySelector("#cast-btn").onclick = function () {
    page = "cast";
    drawCards();
};

document.querySelector("#ep-btn").onclick = function () {
    page = "episodes";
    drawCards();
};

document.querySelector("#sort-btn").onclick = function () {
    episodes.reverse();
    drawCards();
};

document.querySelector("#quiz-btn").onclick = playQuiz;
document.querySelector("#search").oninput = drawCards;

loadData();