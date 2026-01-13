const searchButton = document.getElementById('searchButton');
const tagsInput = document.getElementById('tagsInput');
const resultsEl = document.getElementById('results');
const statusEl = document.getElementById('status');
const prevButton = document.getElementById('prevPage');
const nextButton = document.getElementById('nextPage');
const pageIndicator = document.getElementById('pageIndicator');

const webApp = window.Telegram?.WebApp;
if (webApp) {
  webApp.ready();
}

let currentTags = '';
let currentPage = 0;
let lastCount = 0;

const updatePagination = () => {
  pageIndicator.textContent = `Страница ${currentPage + 1}`;
  prevButton.disabled = currentPage === 0;
  nextButton.disabled = lastCount < 20;
};

const setStatus = (message) => {
  statusEl.textContent = message;
};

const renderResults = (posts) => {
  resultsEl.innerHTML = '';

  posts.forEach((post) => {
    const card = document.createElement('article');
    card.className = 'card';

    const media = document.createElement('div');
    media.className = 'card-media';

    if (['mp4', 'webm'].includes(post.fileExt)) {
      const video = document.createElement('video');
      video.src = post.sampleUrl || post.fileUrl;
      video.controls = true;
      video.playsInline = true;
      media.appendChild(video);
    } else {
      const img = document.createElement('img');
      img.loading = 'lazy';
      img.src = post.previewUrl || post.sampleUrl || post.fileUrl;
      img.alt = post.tags;
      media.appendChild(img);
    }

    const body = document.createElement('div');
    body.className = 'card-body';

    const tags = document.createElement('div');
    tags.className = 'card-tags';
    tags.textContent = post.tags;

    const downloadButton = document.createElement('button');
    downloadButton.textContent = 'Скачать в чат';
    downloadButton.addEventListener('click', () => sendToBot(post));

    body.appendChild(tags);
    body.appendChild(downloadButton);

    card.appendChild(media);
    card.appendChild(body);

    resultsEl.appendChild(card);
  });
};

const fetchPosts = async () => {
  if (!currentTags) {
    setStatus('Введите теги для поиска.');
    return;
  }

  setStatus('Загружаем посты...');

  try {
    const params = new URLSearchParams({
      tags: currentTags,
      page: currentPage
    });

    const response = await fetch(`/api/search?${params.toString()}`);
    if (!response.ok) {
      throw new Error('Ошибка поиска');
    }

    const data = await response.json();
    lastCount = data.count;
    renderResults(data.posts);
    setStatus(data.count ? `Найдено ${data.count} постов.` : 'Ничего не найдено.');
    updatePagination();
  } catch (error) {
    setStatus('Не удалось получить данные. Попробуйте позже.');
  }
};

const sendToBot = (post) => {
  const payload = {
    action: 'download',
    fileUrl: post.fileUrl,
    fileExt: post.fileExt,
    caption: `rule34.xxx #${post.id}`
  };

  if (webApp) {
    webApp.sendData(JSON.stringify(payload));
    setStatus('Отправляем файл в чат...');
  } else {
    window.open(post.fileUrl, '_blank');
  }
};

searchButton.addEventListener('click', () => {
  currentTags = tagsInput.value.trim();
  currentPage = 0;
  fetchPosts();
});

tagsInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    currentTags = tagsInput.value.trim();
    currentPage = 0;
    fetchPosts();
  }
});

prevButton.addEventListener('click', () => {
  if (currentPage > 0) {
    currentPage -= 1;
    fetchPosts();
  }
});

nextButton.addEventListener('click', () => {
  currentPage += 1;
  fetchPosts();
});

updatePagination();
