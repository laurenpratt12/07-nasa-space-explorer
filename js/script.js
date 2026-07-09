// Find our date picker inputs on the page
const startInput = document.getElementById('startDate');
const endInput = document.getElementById('endDate');

// Call the setupDateInputs function from dateRange.js
// This sets up the date pickers to:
// - Default to a range of 9 days (from 9 days ago to today)
// - Restrict dates to NASA's image archive (starting from 1995)
setupDateInputs(startInput, endInput);

// Grab the button and gallery container
const filterButton = document.querySelector('.filters button');
const gallery = document.getElementById('gallery');

// Your NASA API key
const API_KEY = 'aUvjmnOO1Kyowyb4iDtY7RkJ2h7fFvhikaedmg2B';

// Modal elements (created in index.html)
const modal = document.getElementById('modal');
const modalImg = document.getElementById('modalImg');
const modalTitle = document.getElementById('modalTitle');
const modalDate = document.getElementById('modalDate');
const modalExplanation = document.getElementById('modalExplanation');
const modalClose = document.getElementById('modalClose');

// --- LEVEL UP: Random Space Fact ---

// A collection of fun space facts. One is chosen at random each time the page loads
// and each time the user clicks "Get Space Images".
const spaceFacts = [
  "Did you know? A day on Venus is longer than its year.",
  "Did you know? Neutron stars can spin at a rate of 600 rotations per second.",
  "Did you know? There are more stars in the universe than grains of sand on all of Earth's beaches.",
  "Did you know? The footprints left on the Moon by astronauts will last for millions of years.",
  "Did you know? One million Earths could fit inside the Sun.",
  "Did you know? Saturn would float in water because it's mostly made of gas.",
  "Did you know? Space is completely silent because there's no atmosphere to carry sound.",
  "Did you know? The largest known star, UY Scuti, is over 1,700 times the size of the Sun.",
  "Did you know? A full NASA space suit costs about $12 million.",
  "Did you know? The Milky Way galaxy is on a collision course with the Andromeda galaxy.",
  "Did you know? Jupiter's Great Red Spot is a storm that has raged for at least 350 years.",
  "Did you know? Light from the Sun takes about 8 minutes and 20 seconds to reach Earth.",
  "Did you know? There is a giant cloud of alcohol molecules floating in space near the center of the galaxy.",
  "Did you know? Astronauts grow taller in space because of the lack of gravity compressing their spine.",
  "Did you know? The coldest place in the known universe is the Boomerang Nebula."
];

// Picks a random fact from the array and displays it above the gallery
function showRandomSpaceFact() {
  const factElement = document.getElementById('spaceFact');
  const randomIndex = Math.floor(Math.random() * spaceFacts.length);
  factElement.textContent = `🌌 ${spaceFacts[randomIndex]}`;
}

// Show a fact as soon as the page loads
showRandomSpaceFact();

// Fetch images whenever the button is clicked
filterButton.addEventListener('click', getSpaceImages);

// Fetches APOD data from NASA's API for the selected date range
async function getSpaceImages() {
  const startDate = startInput.value;
  const endDate = endInput.value;

  // Show a new random fact each time the user requests new images
  showRandomSpaceFact();

  // Show loading message
  gallery.innerHTML = `
    <div class="placeholder">
      <div class="placeholder-icon">🔄</div>
      <p>Loading space photos…</p>
    </div>
  `;

  const url = `https://api.nasa.gov/planetary/apod?api_key=${API_KEY}&start_date=${startDate}&end_date=${endDate}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.msg || 'Something went wrong fetching NASA data.');
    }

    // NASA returns a single object (not an array) if start_date === end_date
    const items = Array.isArray(data) ? data : [data];

    // Show most recent first
    items.reverse();

    renderGallery(items);
  } catch (error) {
    gallery.innerHTML = `
      <div class="placeholder">
        <div class="placeholder-icon">⚠️</div>
        <p>Oops! ${error.message}</p>
      </div>
    `;
  }
}

// --- LEVEL UP: Handle APOD Video Entries ---

// Converts a standard YouTube watch/share URL into an embeddable URL.
// Returns null if the URL isn't a recognizable YouTube link (e.g. Vimeo).
function getYouTubeEmbedUrl(url) {
  const watchMatch = url.match(/youtube\.com\/watch\?v=([^&]+)/);
  const shortMatch = url.match(/youtu\.be\/([^?]+)/);
  const embedMatch = url.match(/youtube\.com\/embed\/([^?]+)/);

  const videoId = watchMatch?.[1] || shortMatch?.[1] || embedMatch?.[1];
  return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
}

// Builds and displays the gallery from the array of APOD items
function renderGallery(items) {
  gallery.innerHTML = '';

  items.forEach((item) => {
    const galleryItem = document.createElement('div');
    galleryItem.classList.add('gallery-item');

    if (item.media_type === 'image') {
      galleryItem.innerHTML = `
        <img src="${item.url}" alt="${item.title}" />
        <p><strong>${item.title}</strong></p>
        <p>${item.date}</p>
      `;
      galleryItem.addEventListener('click', () => openModal(item));
    } else if (item.media_type === 'video') {
      const embedUrl = getYouTubeEmbedUrl(item.url);

      if (embedUrl) {
        // Embed the YouTube video directly in the gallery card
        galleryItem.innerHTML = `
          <div class="video-embed">
            <iframe
              src="${embedUrl}"
              title="${item.title}"
              frameborder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
            ></iframe>
          </div>
          <p><strong>${item.title}</strong></p>
          <p>${item.date}</p>
        `;
      } else {
        // Fallback: clear clickable link for non-YouTube videos (e.g. Vimeo)
        galleryItem.innerHTML = `
          <div class="video-thumb">
            <a href="${item.url}" target="_blank" rel="noopener">🎬 Watch video</a>
          </div>
          <p><strong>${item.title}</strong></p>
          <p>${item.date}</p>
        `;
      }
    }

    gallery.appendChild(galleryItem);
  });
}

// Opens the modal and fills it with the selected item's details
function openModal(item) {
  modalImg.src = item.hdurl || item.url;
  modalImg.alt = item.title;
  modalTitle.textContent = item.title;
  modalDate.textContent = item.date;
  modalExplanation.textContent = item.explanation;
  modal.classList.add('open');
}

// Hides the modal
function closeModal() {
  modal.classList.remove('open');
}

modalClose.addEventListener('click', closeModal);

// Close modal when clicking the dark overlay (outside the modal content)
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});