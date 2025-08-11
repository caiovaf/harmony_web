const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get("id");
    const posts = JSON.parse(localStorage.getItem("posts_harmony") || "{}");

    let post = null;

    for (const topic in posts) {
      const found = posts[topic].find(p => p.id === postId);
      if (found) {
        post = found;
        break;
      }
    }

    const container = document.getElementById("postContainer");

    if (post) {
      const comments = post.comments || [];
      const likes = post.likes || 0;

      container.innerHTML = `
        <div class="post-detalhado">
          <div class="post-meta">por: ${post.author} • ${post.time}</div>
          <h3>${post.title}</h3>
          ${post.image ? `<img src="${post.image}" class="post-img">` : ""}
          <p>${post.body}</p>
          <button onclick="curtir()">❤️ Curtir (<span id="likeCount">${likes}</span>)</button>
          <div>
            <input type="text" id="commentInput" class="comment-input" placeholder="Comente algo..." />
            <button onclick="comentar()">Comentar</button>
          </div>
          <ul id="commentsList">
            ${comments.map(c => `<li><strong>${c.user}</strong>: ${c.text}</li>`).join("")}
          </ul>
           <button onclick="location.href='index.html'" class="back-button" style="margin-top: 20px;">⬅ Voltar para o início</button>
        </div>
      `;
    } else {
      container.innerHTML = "<p>Post não encontrado.</p>";
    }

    function curtir() {
      post.likes = (post.likes || 0) + 1;
      document.getElementById("likeCount").innerText = post.likes;
      localStorage.setItem("posts_harmony", JSON.stringify(posts));
    }

    function comentar() {
      const input = document.getElementById("commentInput");
      const text = input.value.trim();
      if (!text) return;

      const comment = {
        user: localStorage.getItem("currentUser") || "Anônimo",
        text
      };

      post.comments = post.comments || [];
      post.comments.push(comment);

      const ul = document.getElementById("commentsList");
      ul.innerHTML = post.comments.map(c => `<li><strong>${c.user}</strong>: ${c.text}</li>`).join("");
      input.value = "";

      localStorage.setItem("posts_harmony", JSON.stringify(posts));
    }