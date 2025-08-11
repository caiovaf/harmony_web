

const userMenuBtn = document.getElementById('userMenuBtn');
const userDropdown = document.getElementById('userDropdown');

userMenuBtn?.addEventListener('click', () => {
  userDropdown.style.display = userDropdown.style.display === 'block' ? 'none' : 'block';
});

window.addEventListener('click', (e) => {
  if (!userMenuBtn.contains(e.target) && !userDropdown.contains(e.target)) {
    userDropdown.style.display = 'none';
  }
});


let currentUser = localStorage.getItem("currentUser") || null;
const allPosts = {
  novidades: [],
  popular: [],
  jogos: [],
  tecnologia: [],
  filmes: []
};

function updateContent(title, posts, topicKey = null) {
  const content = document.querySelector('.content');
  let html = `<h2>${title}</h2>`;

  if (title === "Novidades") {
    html += `<div class="post"><p>Confira as últimas novidades da plataforma!<br>Bem-vindo à Harmony!</p></div>`;
  }

  window.__posts = window.__posts || {};
  posts.forEach((p, index) => {
    const id = p.id || `${title}_${index}`;
    p.id = id; // adiciona o id se não existir
    window.__posts[id] = p;

    html += `
      <div class="post" onclick="location.href='post.html?id=${id}'">
        ${p.author && p.time ? `<div class="post-meta">por: ${p.author} • ${p.time}</div>` : ""}
        ${p.title ? `<h4>${p.title}</h4>` : ""}
        ${p.image ? `<img src="${p.image}" class="post-img" alt="Imagem do post">` : ""}
        <p>${p.body}</p>
      </div>
    `;
  });


  content.innerHTML = html;

  if (topicKey && ["jogos", "tecnologia", "filmes"].includes(topicKey)) {
    document.getElementById("openPostBtn").style.display = "block";
    document.getElementById("communitySelect").value = topicKey;
  } else {
    document.getElementById("openPostBtn").style.display = "none";
  }
}


document.querySelector(".menu-button:nth-child(1)")?.addEventListener("click", () => {
  const savedPosts = localStorage.getItem("posts_harmony");
  if (savedPosts) Object.assign(allPosts, JSON.parse(savedPosts));

  let combined = [];
  ["jogos", "tecnologia", "filmes"].forEach(topic => {
    combined.push(...allPosts[topic]);
  });

  updateContent("Novidades", combined);
});

document.querySelector(".menu-button:nth-child(2)")?.addEventListener("click", () => {
  updateContent("Posts mais curtidos", allPosts.popular);
});

document.querySelectorAll(".topic-button")[0]?.addEventListener("click", () => {
  updateContent('Posts do tema "Jogos"', allPosts.jogos, "jogos");
});
document.querySelectorAll(".topic-button")[1]?.addEventListener("click", () => {
  updateContent('Posts do tema "Tecnologia"', allPosts.tecnologia, "tecnologia");
});
document.querySelectorAll(".topic-button")[2]?.addEventListener("click", () => {
  updateContent('Posts do tema "Filmes e TV"', allPosts.filmes, "filmes");
});

window.addEventListener("DOMContentLoaded", () => {
  const savedPosts = localStorage.getItem("posts_harmony");
  if (savedPosts) Object.assign(allPosts, JSON.parse(savedPosts));

let combined = [];
["jogos", "tecnologia", "filmes"].forEach(topic => {
  combined.push(...allPosts[topic]);
});
combined.sort((a, b) => new Date(b.time) - new Date(a.time));

  updateContent("Novidades", combined);

  document.getElementById("openPostBtn")?.addEventListener("click", () => {
    const container = document.getElementById("createPostContainer");
    container.style.display = container.style.display === "block" ? "none" : "block";
  });

  document.querySelector(".create-post-form")?.addEventListener("submit", function (e) {
    e.preventDefault();

    const title = document.getElementById("postTitle").value.trim();
    const body = document.getElementById("postBody").value.trim();
    const community = document.getElementById("communitySelect").value;
    const imageInput = document.getElementById("postImage");

    if (title && body && currentUser) {
      if (imageInput.files.length > 0) {
        toBase64(imageInput.files[0], function(base64Image) {
          salvarPost(title, body, community, base64Image);
        });
      } else {
        salvarPost(title, body, community, "");
      }
    }
  });

  function toBase64(file, callback) {
    const reader = new FileReader();
    reader.onloadend = function () {
      callback(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function salvarPost(title, body, community, image) {
    const post = {
      id: crypto.randomUUID(),
      title,
      body,
      author: currentUser,
      time: new Date().toLocaleString(),
      image,
      likes: 0,
      comments: []
    };

    allPosts[community].unshift(post);
    localStorage.setItem("posts_harmony", JSON.stringify(allPosts));
    updateContent(`Posts do tema "${capitalize(community)}"`, allPosts[community], community);
    document.querySelector(".create-post-form").reset();
    document.getElementById("createPostContainer").style.display = "none";
  }

  document.getElementById("logoutBtn")?.addEventListener("click", () => {
    localStorage.removeItem("currentUser");
    location.reload();
  });

  document.querySelector(".login-button")?.addEventListener("click", () => {
    document.getElementById("loginModal").style.display = "flex";
  });
  document.querySelector(".register-button")?.addEventListener("click", () => {
    document.getElementById("registerModal").style.display = "flex";
  });

  document.querySelectorAll(".close-modal").forEach(btn => {
    btn.addEventListener("click", () => {
      btn.closest(".modal-bg").style.display = "none";
    });
  });

  document.getElementById("registerForm")?.addEventListener("submit", function (e) {
    e.preventDefault();
    const user = document.getElementById("registerUsername").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const pass = document.getElementById("registerPassword").value.trim();

    let usernameExists = false;
    let emailExists = false;

    for (let key in localStorage) {
      if (key.startsWith("user_")) {
        const storedUser = JSON.parse(localStorage.getItem(key));
        if (storedUser.user === user) usernameExists = true;
        if (storedUser.email === email) emailExists = true;
      }
    }

    if (usernameExists) {
      alert("Este nome de usuário já está em uso.");
      return;
    }
    if (emailExists) {
      alert("Este e-mail já está em uso.");
      return;
    }

    if (user && email && pass) {
      localStorage.setItem("user_" + email, JSON.stringify({ user, email, pass }));
      alert("Registrado com sucesso!");
      this.reset();
      document.getElementById("registerModal").style.display = "none";
    }
  });

  document.getElementById("loginForm")?.addEventListener("submit", function (e) {
    e.preventDefault();
    const usernameOrEmail = document.getElementById("loginUsername").value.trim();
    const pass = document.getElementById("loginPassword").value.trim();

    let userFound = null;

    for (let key in localStorage) {
      if (key.startsWith("user_")) {
        const userObj = JSON.parse(localStorage.getItem(key));
        if (
          userObj &&
          (userObj.user === usernameOrEmail || userObj.email === usernameOrEmail) &&
          userObj.pass === pass
        ) {
          userFound = userObj;
          break;
        }
      }
    }

    if (userFound) {
      currentUser = userFound.user;
      localStorage.setItem("currentUser", currentUser);
      document.getElementById("loginModal").style.display = "none";
      document.querySelector(".login-button").style.display = "none";
      document.querySelector(".register-button").style.display = "none";
      document.querySelector(".user-icon").insertAdjacentHTML(
        "afterend",
        `<span style='color:white;font-weight:bold'>${currentUser}</span>`
      );
      alert("Bem-vindo(a), " + currentUser + "!");
      document.getElementById("logoutBtn").style.display = "inline";
    } else {
      alert("Usuário ou senha incorretos.");
    }
  });

  document.getElementById("searchInput")?.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      searchPosts(this.value.trim().toLowerCase());
    }
  });

  function searchPosts(term) {
    if (!term) return;

    let results = [];

    Object.keys(allPosts).forEach(key => {
      allPosts[key].forEach(post => {
        if (
          post.title?.toLowerCase().includes(term) ||
          post.body?.toLowerCase().includes(term)
        ) {
          results.push({ ...post });
        }
      });
    });

    if (results.length > 0) {
      updateContent(`Resultados para "${term}"`, results);
    } else {
      updateContent(`Nenhum resultado encontrado para "${term}"`, []);
    }
  }
});

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}


let postAberto = null;

function abrirPostCompletoById(postId) {
  const post = window.__posts?.[postId];
  if (!post) return;

  postAberto = post;
  const modal = document.getElementById("postModal");
  const content = document.getElementById("postDetalhadoContent");
  modal.style.display = "flex";

  const comments = post.comments || [];
  const likes = post.likes || 0;

  content.innerHTML = `
    <div class="post-meta">por: ${post.author} • ${post.time}</div>
    <h3>${post.title}</h3>
    ${post.image ? `<img src="${post.image}" class="post-img" alt="Imagem do post">` : ""}
    <p>${post.body}</p>
    <button onclick="curtirPost()">❤️ Curtir (<span id="likeCount">${likes}</span>)</button>
    <div>
      <input type="text" id="commentInput" class="comment-input" placeholder="Escreva um comentário..." />
      <button class="comment-btn" onclick="comentarPost()">Comentar</button>
    </div>
    <ul id="commentsList">
      ${comments.map(c => `<li><strong>${c.user}</strong>: ${c.text}</li>`).join("")}
    </ul>
  `;
}

function curtirPost() {
  postAberto.likes = (postAberto.likes || 0) + 1;
  document.getElementById("likeCount").innerText = postAberto.likes;
  localStorage.setItem("posts_harmony", JSON.stringify(allPosts));
}

function comentarPost() {
  const input = document.getElementById("commentInput");
  const text = input.value.trim();
  if (!text) return;

  const comment = {
    user: currentUser || "Anônimo",
    text
  };

  postAberto.comments = postAberto.comments || [];
  postAberto.comments.push(comment);

  const ul = document.getElementById("commentsList");
  ul.innerHTML = postAberto.comments.map(c => `<li><strong>${c.user}</strong>: ${c.text}</li>`).join("");
  input.value = "";

  localStorage.setItem("posts_harmony", JSON.stringify(allPosts));
}
