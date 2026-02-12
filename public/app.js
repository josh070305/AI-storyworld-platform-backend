const state = {
  token: localStorage.getItem("token") || "",
  user: JSON.parse(localStorage.getItem("user") || "null"),
  stories: [],
  activeStoryId: null
};

const el = {
  authStatus: document.getElementById("authStatus"),
  registerTab: document.getElementById("registerTab"),
  loginTab: document.getElementById("loginTab"),
  registerForm: document.getElementById("registerForm"),
  loginForm: document.getElementById("loginForm"),
  logoutBtn: document.getElementById("logoutBtn"),
  storyForm: document.getElementById("storyForm"),
  storiesList: document.getElementById("storiesList"),
  storyViewer: document.getElementById("storyViewer"),
  selectedMeta: document.getElementById("selectedMeta"),
  refreshBtn: document.getElementById("refreshBtn"),
  generateBtn: document.getElementById("generateBtn"),
  toast: document.getElementById("toast")
};

function showToast(message) {
  el.toast.textContent = message;
  el.toast.classList.remove("hidden");
  setTimeout(() => el.toast.classList.add("hidden"), 2600);
}

async function api(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `Request failed: ${res.status}`);
  }

  return data;
}

function setAuth(token, user) {
  state.token = token;
  state.user = user;

  if (token) {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
  } else {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }

  renderAuth();
}

function renderAuth() {
  if (state.token && state.user) {
    el.authStatus.textContent = `Logged in as ${state.user.name} (${state.user.email})`;
    el.logoutBtn.classList.remove("hidden");
  } else {
    el.authStatus.textContent = "Not logged in";
    el.logoutBtn.classList.add("hidden");
  }
}

function renderStories() {
  if (!state.stories.length) {
    el.storiesList.innerHTML = "<p>No stories yet. Generate your first story.</p>";
    return;
  }

  el.storiesList.innerHTML = state.stories
    .map(
      (story) => `
      <article class="story-item">
        <h3>${escapeHtml(story.title)}</h3>
        <small>${new Date(story.createdAt).toLocaleString()} | ${escapeHtml(story.genre)} | ${escapeHtml(story.tone)}</small>
        <div class="story-actions">
          <button data-view="${story._id}">View</button>
          <button data-delete="${story._id}">Delete</button>
        </div>
      </article>
    `
    )
    .join("");
}

function escapeHtml(str = "") {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function loadStories() {
  if (!state.token) {
    state.stories = [];
    renderStories();
    return;
  }

  const stories = await api("/api/stories");
  state.stories = stories;
  renderStories();
}

function switchTo(tab) {
  const registerActive = tab === "register";

  el.registerTab.classList.toggle("active", registerActive);
  el.loginTab.classList.toggle("active", !registerActive);
  el.registerForm.classList.toggle("hidden", !registerActive);
  el.loginForm.classList.toggle("hidden", registerActive);
}

el.registerTab.addEventListener("click", () => switchTo("register"));
el.loginTab.addEventListener("click", () => switchTo("login"));

el.registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("registerName").value.trim();
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value;

  try {
    const data = await api("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password })
    });

    setAuth(data.token, data.user);
    showToast("Registration successful");
    await loadStories();
  } catch (err) {
    showToast(err.message);
  }
});

el.loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  try {
    const data = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });

    setAuth(data.token, data.user);
    showToast("Login successful");
    await loadStories();
  } catch (err) {
    showToast(err.message);
  }
});

el.logoutBtn.addEventListener("click", () => {
  setAuth("", null);
  state.activeStoryId = null;
  el.storyViewer.textContent = "Generate or select a story to view it here.";
  el.selectedMeta.textContent = "No story selected";
  loadStories();
  showToast("Logged out");
});

el.storyForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!state.token) {
    showToast("Login first to generate stories");
    return;
  }

  const prompt = document.getElementById("prompt").value.trim();
  const genre = document.getElementById("genre").value.trim();
  const tone = document.getElementById("tone").value.trim();
  const targetWordCount = Number(document.getElementById("wordCount").value || 700);

  el.generateBtn.disabled = true;
  el.generateBtn.textContent = "Generating...";

  try {
    const story = await api("/api/stories/generate", {
      method: "POST",
      body: JSON.stringify({ prompt, genre, tone, targetWordCount })
    });

    showToast("Story generated");
    state.activeStoryId = story._id;
    el.selectedMeta.textContent = `${story.title} | ${story.genre} | ${story.tone}`;
    el.storyViewer.textContent = story.content;

    document.getElementById("prompt").value = "";

    await loadStories();
  } catch (err) {
    showToast(err.message);
  } finally {
    el.generateBtn.disabled = false;
    el.generateBtn.textContent = "Generate";
  }
});

el.refreshBtn.addEventListener("click", async () => {
  try {
    await loadStories();
    showToast("Stories refreshed");
  } catch (err) {
    showToast(err.message);
  }
});

el.storiesList.addEventListener("click", async (e) => {
  const viewId = e.target.getAttribute("data-view");
  const deleteId = e.target.getAttribute("data-delete");

  if (viewId) {
    try {
      const story = await api(`/api/stories/${viewId}`);
      state.activeStoryId = story._id;
      el.selectedMeta.textContent = `${story.title} | ${story.genre} | ${story.tone}`;
      el.storyViewer.textContent = story.content;
    } catch (err) {
      showToast(err.message);
    }
  }

  if (deleteId) {
    if (!window.confirm("Delete this story permanently?")) {
      return;
    }

    try {
      await api(`/api/stories/${deleteId}`, { method: "DELETE" });
      showToast("Story deleted");

      if (state.activeStoryId === deleteId) {
        state.activeStoryId = null;
        el.selectedMeta.textContent = "No story selected";
        el.storyViewer.textContent = "Generate or select a story to view it here.";
      }

      await loadStories();
    } catch (err) {
      showToast(err.message);
    }
  }
});

async function init() {
  renderAuth();

  if (state.token) {
    try {
      const me = await api("/api/auth/me");
      setAuth(state.token, me);
    } catch {
      setAuth("", null);
    }
  }

  await loadStories();
}

init();