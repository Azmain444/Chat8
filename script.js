// 🔥 Firebase init
firebase.initializeApp({
  apiKey: "AIzaSyBR6h_7bbFtlJf-B5BAcx582_T-Y6c5Koc",
  databaseURL: "https://chat-52bcd-default-rtdb.firebaseio.com"
});
const db = firebase.database();

// UI refs
const usernameScreen = document.getElementById("usernameScreen");
const menuScreen = document.getElementById("menuScreen");
const globalScreen = document.getElementById("globalScreen");
const privateMenu = document.getElementById("privateMenu");
const privateScreen = document.getElementById("privateScreen");

const usernameInput = document.getElementById("usernameInput");
const saveUsername = document.getElementById("saveUsername");

const goGlobal = document.getElementById("goGlobal");
const goPrivate = document.getElementById("goPrivate");

const backFromGlobal = document.getElementById("backFromGlobal");
const backFromPrivateMenu = document.getElementById("backFromPrivateMenu");
const backFromPrivateChat = document.getElementById("backFromPrivateChat");

const messages = document.getElementById("messages");
const privateMessages = document.getElementById("privateMessages");

const msgInput = document.getElementById("msgInput");
const privateInput = document.getElementById("privateInput");

const sendBtn = document.getElementById("sendBtn");
const sendPrivate = document.getElementById("sendPrivate");

const onlineCount = document.getElementById("onlineCount");
const searchUser = document.getElementById("searchUser");
const searchResults = document.getElementById("searchResults");
const privateTitle = document.getElementById("privateTitle");

// State
let username = null;
let uid = Math.random().toString(36).slice(2);
let currentRef = null;

// Screen switch
function show(screen) {
  [usernameScreen, menuScreen, globalScreen, privateMenu, privateScreen]
    .forEach(s => s.classList.remove("active"));
  screen.classList.add("active");
}

// Always ask username
show(usernameScreen);

// Save username
saveUsername.onclick = () => {
  const name = usernameInput.value.trim();
  if (!name) return alert("Username is required");

  username = name;
  db.ref("online/" + uid).set(username);
  db.ref("online/" + uid).onDisconnect().remove();
  show(menuScreen);
};

// Online count
db.ref("online").on("value", s => {
  onlineCount.textContent =
    Object.keys(s.val() || {}).length + " online";
});

// Navigation
goGlobal.onclick = () => {
  currentRef = db.ref("global");
  listen(messages);
  show(globalScreen);
};

goPrivate.onclick = () => show(privateMenu);

backFromGlobal.onclick =
backFromPrivateMenu.onclick =
backFromPrivateChat.onclick = () => show(menuScreen);

// Send message
sendBtn.onclick = () => send(msgInput);
sendPrivate.onclick = () => send(privateInput);

function send(input) {
  if (!input.value) return;
  currentRef.push({
    user: username,
    uid: uid,
    text: input.value
  });
  input.value = "";
}

// 🔥 LISTEN (ADD + REMOVE)
function listen(box) {
  box.innerHTML = "";
  currentRef.off();

  currentRef.on("child_added", s => {
    const m = s.val();
    const div = document.createElement("div");
    div.className = "msg" + (m.uid === uid ? " mine" : "");
    div.id = s.key;

    div.innerHTML = `<b>${m.user}:</b> ${m.text}`;

    if (m.uid === uid) {
      const d = document.createElement("span");
      d.textContent = " delete";
      d.className = "del";
      d.onclick = () => currentRef.child(s.key).remove();
      div.appendChild(d);
    }

    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  });

  currentRef.on("child_removed", s => {
    const el = document.getElementById(s.key);
    if (el) el.remove();
  });
}

// Search private user
searchUser.oninput = () => {
  searchResults.innerHTML = "";
  const q = searchUser.value.toLowerCase();
  if (!q) return;

  db.ref("online").once("value", s => {
    Object.entries(s.val() || {}).forEach(([id, name]) => {
      if (name.toLowerCase().includes(q) && id !== uid) {
        const d = document.createElement("div");
        d.className = "user";
        d.textContent = name;
        d.onclick = () => openPrivate(id, name);
        searchResults.appendChild(d);
      }
    });
  });
};

function openPrivate(id, name) {
  const pid = [uid, id].sort().join("_");
  currentRef = db.ref("private/" + pid);
  privateTitle.textContent = "Chat with " + name;
  listen(privateMessages);
  show(privateScreen);
}