const form = document.getElementById('form');
const search = document.getElementById('search');
const result = document.getElementById('result');
const more = document.getElementById('more');

const apiURL = 'https://api.lyrics.ovh';

async function searchSongs(term) {
  try {
    result.innerHTML = '<p>Searching...</p>';
    more.innerHTML = '';

    const res = await fetch(`${apiURL}/suggest/${encodeURIComponent(term)}`);
    if (!res.ok) {
      throw new Error(`Search failed (${res.status})`);
    }

    const data = await res.json();
    showDataSafe(data);
  } catch (error) {
    const message = document.createElement('p');
    message.textContent = `Unable to search: ${error.message}`;
    result.replaceChildren(message);
    more.innerHTML = '';
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const searchTerm = search.value.trim();

  if (!searchTerm) {
    alert('Please type in a search term');
  } else {
    searchSongs(searchTerm);
  }
});

function showDataUnsafe(lyrics) {
  result.innerHTML = `
    <ul class="songs">
      ${lyrics.data
        .map(
          (song) => `<li>
      <span><strong>${song.artist.name}</strong> - ${song.title}</span>
      <button class="btn" data-artist="${song.artist.name}" data-songtitle="${song.title}">Get Lyrics</button>
    </li>`
        )
        .join('')}
    </ul>
  `;

  if (lyrics.prev || lyrics.next) {
    more.innerHTML = `
      ${
        lyrics.prev
          ? `<button class="btn" onclick="getMoreSongs('${lyrics.prev}')">Prev</button>`
          : ''
      }
      ${
        lyrics.next
          ? `<button class="btn" onclick="getMoreSongs('${lyrics.next}')">Next</button>`
          : ''
      }
    `;
  } else {
    more.innerHTML = '';
  }
}

function showDataSafe(lyrics) {
  result.innerHTML = '';
  more.innerHTML = '';

  if (!lyrics.data || lyrics.data.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.textContent = 'No results found';
    result.appendChild(emptyMessage);
    return;
  }

  const ul = document.createElement('ul');
  ul.className = 'songs';

  lyrics.data.forEach((song) => {
    const li = document.createElement('li');

    const span = document.createElement('span');

    const strong = document.createElement('strong');
    strong.textContent = song.artist.name;

    span.appendChild(strong);
    span.appendChild(document.createTextNode(` - ${song.title}`));
    li.appendChild(span);

    const button = document.createElement('button');
    button.className = 'btn';
    button.textContent = 'Get Lyrics';
    button.dataset.artist = song.artist.name;
    button.dataset.songtitle = song.title;

    li.appendChild(button);
    ul.appendChild(li);
  });

  result.appendChild(ul);

  if (lyrics.prev || lyrics.next) {
    if (lyrics.prev) {
      const prevButton = document.createElement('button');
      prevButton.className = 'btn';
      prevButton.textContent = 'Prev';
      prevButton.addEventListener('click', () => getMoreSongs(lyrics.prev));
      more.appendChild(prevButton);
    }

    if (lyrics.next) {
      const nextButton = document.createElement('button');
      nextButton.className = 'btn';
      nextButton.textContent = 'Next';
      nextButton.addEventListener('click', () => getMoreSongs(lyrics.next));
      more.appendChild(nextButton);
    }
  }
}

result.addEventListener('click', (e) => {
  const clickedEl = e.target;

  if (clickedEl.tagName === 'BUTTON') {
    const artist = clickedEl.getAttribute('data-artist');
    const songTitle = clickedEl.getAttribute('data-songtitle');

    getLyricsSafe(artist, songTitle);
  }
});

async function getLyricsUnsafe(artist, songTitle) {
  const res = await fetch(`${apiURL}/v1/${artist}/${songTitle}`);
  const data = await res.json();

  if (data.error) {
    result.innerHTML = data.error;
  } else {
    const lyrics = data.lyrics.replace(/(\r\n|\r|\n)/g, '<br>');

    result.innerHTML = `
            <h2><strong>${artist}</strong> - ${songTitle}</h2>
            <span>${lyrics}</span>
        `;
  }

  more.innerHTML = '';
}

async function getLyricsSafe(artist, songTitle) {
  try {
    result.innerHTML = '<p>Loading lyrics...</p>';
    more.innerHTML = '';

    const res = await fetch(
      `${apiURL}/v1/${encodeURIComponent(artist)}/${encodeURIComponent(songTitle)}`
    );
    if (!res.ok) {
      throw new Error(`Lyrics request failed (${res.status})`);
    }

    const data = await res.json();
    result.innerHTML = '';

    if (data.error) {
      const errorMessage = document.createElement('p');
      errorMessage.textContent = data.error;
      result.append(errorMessage);
      return;
    }

    const heading = document.createElement('h2');
    const strong = document.createElement('strong');
    strong.textContent = artist;

    heading.append(strong, ` - ${songTitle}`);
    result.append(heading);

    const span = document.createElement('span');
    const lines = data.lyrics.split(/\r\n|\r|\n/);
    lines.forEach((line, index) => {
      span.append(line);
      if (index < lines.length - 1) {
        span.append(document.createElement('br'));
      }
    });

    result.append(span);
  } catch (error) {
    result.innerHTML = '';
    const message = document.createElement('p');
    message.textContent = `Unable to load lyrics: ${error.message}`;
    result.append(message);
  }
}

async function getMoreSongs(path) {
  try {
    result.innerHTML = '<p>Loading...</p>';
    more.innerHTML = '';

    const res = await fetch(`${apiURL}${path}`);
    if (!res.ok) {
      throw new Error(`Search failed (${res.status})`);
    }

    const data = await res.json();
    showDataSafe(data);
  } catch (error) {
    const message = document.createElement('p');
    message.textContent = `Unable to load results: ${error.message}`;
    result.replaceChildren(message);
  }
}