const BLOG_STORAGE_KEY = "bloom_blog_posts";
const LIKES_STORAGE_KEY = "bloom_blog_likes";
const COMMENTS_STORAGE_KEY = "bloom_blog_comments";
const THEME_STORAGE_KEY = "bloom_blog_theme";

const sampleBlogs = [
  {
    id: "1",
    title: "Designing mindful mornings for creative focus",
    image:
      "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1000&q=80",
    category: "Lifestyle",
    date: "2025-01-10",
    content:
      "Mornings set the tone for our entire day. Craft routines that embrace stillness, hydration, journaling, and sunlight so your creative energy flows without friction. In this article we explore small rituals to prime your mind and how to maintain them consistently even when life gets busy. Remember: slow is smooth, smooth is fast.",
  },
  {
    id: "2",
    title: "The no-fluff guide to shipping side projects",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=80",
    category: "Productivity",
    date: "2025-02-03",
    content:
      "Launching side projects is less about ideas and more about momentum. Break work into weekly outcomes, set ruthless constraints, and use lightweight tooling. We look at a 4-week roadmap that takes your concept from note to launch, plus tactics to gather feedback without an audience.",
  },
  {
    id: "3",
    title: "Why your brand needs a point of view in 2025",
    image:
      "https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?auto=format&fit=crop&w=1000&q=80",
    category: "Business",
    date: "2025-03-18",
    content:
      "Audiences follow clarity. Brands that articulate and repeat a bold point of view build trust faster. Learn practical prompts to define your stance, create editorial themes around it, and translate POV into product decisions so your audience instantly recognizes your work.",
  },
];

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  bootstrapData();
  setupNav();
  routePage();
  document.getElementById("year").textContent = new Date().getFullYear();
});

function bootstrapData() {
  if (!localStorage.getItem(BLOG_STORAGE_KEY)) {
    localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(sampleBlogs));
  }
  if (!localStorage.getItem(LIKES_STORAGE_KEY)) {
    localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify({}));
  }
  if (!localStorage.getItem(COMMENTS_STORAGE_KEY)) {
    localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify({}));
  }
}

function routePage() {
  const page = document.body.dataset.page;
  if (page === "home") renderHomePage();
  if (page === "details") renderDetailPage();
  if (page === "create") renderCreatePage();
}

function getBlogs() {
  return JSON.parse(localStorage.getItem(BLOG_STORAGE_KEY)) || [];
}

function saveBlogs(blogs) {
  localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(blogs));
}

const getLikes = () =>
  JSON.parse(localStorage.getItem(LIKES_STORAGE_KEY)) || {};

const saveLikes = (likes) =>
  localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(likes));

function getComments() {
  return JSON.parse(localStorage.getItem(COMMENTS_STORAGE_KEY)) || {};
}

function saveComments(comments) {
  localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(comments));
}

function renderHomePage() {
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  const sortSelect = document.getElementById("sortSelect");
  const blogList = document.getElementById("blogList");
  const emptyState = document.getElementById("emptyState");

  const categories = ["all", ...new Set(getBlogs().map((b) => b.category))];
  categories.forEach((category) => {
    if (![...categoryFilter.options].some((opt) => opt.value === category)) {
      const option = document.createElement("option");
      option.value = category;
      option.textContent =
        category === "all" ? "All categories" : category;
      categoryFilter.appendChild(option);
    }
  });

  const render = () => {
    const query = searchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value;
    const sortBy = sortSelect.value;
    let blogs = [...getBlogs()];

    if (query) {
      blogs = blogs.filter(
        (blog) =>
          blog.title.toLowerCase().includes(query) ||
          blog.content.toLowerCase().includes(query)
      );
    }

    if (selectedCategory !== "all") {
      blogs = blogs.filter(
        (blog) => blog.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    blogs.sort((a, b) => {
      if (sortBy === "newest") return new Date(b.date) - new Date(a.date);
      if (sortBy === "oldest") return new Date(a.date) - new Date(b.date);
      if (sortBy === "az") return a.title.localeCompare(b.title);
      return 0;
    });

    blogList.innerHTML = "";

    if (!blogs.length) {
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;
    const likes = getLikes();

    blogs.forEach((blog) => {
      const card = document.createElement("article");
      card.className = "blog-card";
      card.innerHTML = `
        <img src="${blog.image}" alt="${blog.title}" loading="lazy" />
        <div class="blog-content">
          <div class="blog-meta">
            <span>${new Date(blog.date).toLocaleDateString()}</span>
            <span class="tag">${blog.category}</span>
          </div>
          <h2 class="blog-title">${blog.title}</h2>
          <p>${truncateText(blog.content, 120)}</p>
          <div class="card-actions">
            <a class="btn ghost" href="blog.html?id=${blog.id}">Read</a>
            <button class="like-button ${
              likes[blog.id] ? "liked" : ""
            }" data-id="${blog.id}">
              <span>♥</span>
              <span>${likes[blog.id] ? 1 : 0}</span>
            </button>
          </div>
        </div>
      `;
      blogList.appendChild(card);
    });

    blogList.querySelectorAll(".like-button").forEach((button) => {
      button.addEventListener("click", () => toggleLike(button.dataset.id));
    });
  };

  searchInput.addEventListener("input", render);
  categoryFilter.addEventListener("change", render);
  sortSelect.addEventListener("change", render);

  render();
}

function renderDetailPage() {
  const params = new URLSearchParams(window.location.search);
  const blogId = params.get("id");
  const blog = getBlogs().find((item) => item.id === blogId);
  const container = document.getElementById("blogDetail");

  if (!blog) {
    container.innerHTML =
      "<p>Blog not found. Head back to the <a href='index.html'>homepage</a>.</p>";
    document.getElementById("commentsSection").hidden = true;
    return;
  }

  container.innerHTML = `
    <header>
      <div>
        <p class="eyebrow">${blog.category}</p>
        <h1>${blog.title}</h1>
        <p class="blog-meta">${new Date(blog.date).toLocaleDateString()}</p>
      </div>
      <div class="detail-actions">
        <button class="btn ghost" id="detailLike">Like</button>
        <a class="btn ghost" href="create.html?id=${blog.id}">Edit</a>
        <button class="btn primary" id="deleteBlog">Delete</button>
      </div>
    </header>
    <img src="${blog.image}" alt="${blog.title}" />
    <p>${blog.content}</p>
  `;

  const likeButton = document.getElementById("detailLike");
  updateDetailLikeState(blogId, likeButton);
  likeButton.addEventListener("click", () => {
    toggleLike(blogId);
    updateDetailLikeState(blogId, likeButton);
  });

  document.getElementById("deleteBlog").addEventListener("click", () => {
    const confirmed = confirm("Delete this blog?");
    if (!confirmed) return;
    const blogs = getBlogs().filter((b) => b.id !== blogId);
    saveBlogs(blogs);
    window.location.href = "index.html";
  });

  renderCommentsSection(blogId);
}

function updateDetailLikeState(blogId, button) {
  const likes = getLikes();
  const liked = !!likes[blogId];
  button.classList.toggle("liked", liked);
  button.textContent = liked ? "♥ Liked" : "♡ Like";
}

function renderCommentsSection(blogId) {
  const commentsList = document.getElementById("commentsList");
  const form = document.getElementById("commentForm");
  const comments = getComments()[blogId] || [];

  commentsList.innerHTML = comments
    .map(
      (comment) => `
        <div class="comment">
          <strong>${comment.name}</strong>
          <small>${new Date(comment.date).toLocaleString()}</small>
          <p>${comment.message}</p>
        </div>
      `
    )
    .join("");

  if (!comments.length) {
    commentsList.innerHTML =
      "<p class='empty-state'>No comments yet. Start the conversation!</p>";
  }

  form.onsubmit = (event) => {
    event.preventDefault();
    const name = document.getElementById("commentName").value.trim();
    const message = document.getElementById("commentMessage").value.trim();
    if (!name || !message) return;

    const store = getComments();
    const entry = { name, message, date: new Date().toISOString() };
    store[blogId] = [...(store[blogId] || []), entry];
    saveComments(store);
    form.reset();
    renderCommentsSection(blogId);
  };
}

function renderCreatePage() {
  const params = new URLSearchParams(window.location.search);
  const blogId = params.get("id");
  const form = document.getElementById("blogForm");
  const formTitle = document.getElementById("formTitle");
  const dateField = document.getElementById("date");

  dateField.value = dateField.value || new Date().toISOString().split("T")[0];

  if (blogId) {
    const blog = getBlogs().find((b) => b.id === blogId);
    if (blog) {
      formTitle.textContent = "Edit blog";
      document.getElementById("blogId").value = blog.id;
      document.getElementById("title").value = blog.title;
      document.getElementById("image").value = blog.image;
      document.getElementById("category").value = blog.category;
      document.getElementById("date").value = blog.date;
      document.getElementById("content").value = blog.content;
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const blogData = {
      id: document.getElementById("blogId").value || crypto.randomUUID(),
      title: document.getElementById("title").value.trim(),
      image: document.getElementById("image").value.trim(),
      category: document.getElementById("category").value.trim(),
      date: document.getElementById("date").value,
      content: document.getElementById("content").value.trim(),
    };

    const blogs = getBlogs();
    const existingIndex = blogs.findIndex((b) => b.id === blogData.id);
    if (existingIndex >= 0) {
      blogs[existingIndex] = blogData;
    } else {
      blogs.push(blogData);
    }

    saveBlogs(blogs);
    form.reset();
    document.getElementById("blogId").value = "";
    alert("Blog saved!");
    window.location.href = `blog.html?id=${blogData.id}`;
  });
}

function toggleLike(id) {
  const likes = getLikes();
  likes[id] = !likes[id];
  saveLikes(likes);
  if (document.body.dataset.page === "home") {
    renderHomePage();
  }
}

function truncateText(text, length) {
  return text.length > length ? `${text.slice(0, length)}…` : text;
}

function setupNav() {
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  if (!toggle || !links) return;
  toggle.addEventListener("click", () => {
    links.classList.toggle("open");
  });
}

function initTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
  }

  const button = document.getElementById("themeToggle");
  if (!button) return;

  button.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const theme = document.body.classList.contains("dark") ? "dark" : "light";
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  });
}

