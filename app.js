// 1. Paste your Supabase Project URL and anon/publishable key below.
const SUPABASE_URL = "PASTE_YOUR_SUPABASE_PROJECT_URL_HERE";
const SUPABASE_ANON_KEY = "PASTE_YOUR_SUPABASE_ANON_KEY_HERE";
const configured = !SUPABASE_URL.includes("PASTE_") && !SUPABASE_ANON_KEY.includes("PASTE_");
const client = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const $ = id => document.getElementById(id);
const status = message => $("status").textContent = message;
const show = (id, yes) => $(id).classList.toggle("hidden", !yes);
let currentUser = null;

async function ready() {
  if (!configured) { status("Setup needed: add your Supabase URL and anon key in app.js, then deploy again."); return; }
  const { data: { session } } = await client.auth.getSession();
  currentUser = session?.user || null;
  renderAuth();
  client.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user || null;
    renderAuth();
  });
}
function renderAuth() {
  show("auth", !currentUser); show("app", !!currentUser); show("logout", !!currentUser);
  if (currentUser) { $("userEmail").textContent = currentUser.email; loadStories(); loadPhotos(); }
}
$("signup").onclick = async () => {
  if (!client) return ready();
  const { error } = await client.auth.signUp({ email: $("email").value.trim(), password: $("password").value });
  status(error ? error.message : "Account request sent. Check your email if confirmation is enabled, then log in.");
};
$("login").onclick = async () => {
  if (!client) return ready();
  const { error } = await client.auth.signInWithPassword({ email: $("email").value.trim(), password: $("password").value });
  status(error ? error.message : "Logged in.");
};
$("logout").onclick = async () => { await client.auth.signOut(); status("Logged out."); };
$("upload").onclick = async () => {
  if (!currentUser) return;
  const chosen = [...$("photos").files];
  if (!chosen.length) return status("Choose one or more photos first.");
  for (const file of chosen) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${currentUser.id}/${Date.now()}-${safeName}`;
    const { error } = await client.storage.from("photos").upload(path, file, { upsert: false });
    if (error) { status(`Upload stopped: ${error.message}`); return; }
  }
  $("photos").value = ""; status("Upload complete."); loadPhotos();
};
async function loadPhotos() {
  const { data, error } = await client.storage.from("photos").list(currentUser.id, { limit: 100, sortBy: { column: "created_at", order: "desc" } });
  if (error) return status(error.message);
  $("gallery").innerHTML = "";
  for (const item of (data || [])) {
    if (!item.name) continue;
    const path = `${currentUser.id}/${item.name}`;
    const { data: signed } = await client.storage.from("photos").createSignedUrl(path, 3600);
    const card = document.createElement("div"); card.className = "photo";
    const img = document.createElement("img"); img.src = signed?.signedUrl || ""; img.alt = item.name;
    const name = document.createElement("div"); name.textContent = item.name;
    const link = document.createElement("a"); link.href = signed?.signedUrl || "#"; link.textContent = "View / download"; link.target = "_blank";
    const del = document.createElement("button"); del.textContent = "Delete";
    del.onclick = async () => { const { error } = await client.storage.from("photos").remove([path]); status(error ? error.message : "Photo deleted."); loadPhotos(); };
    card.append(img, name, link, del); $("gallery").append(card);
  }
}
$("saveStory").onclick = async () => {
  const title = $("storyTitle").value.trim(), body = $("storyText").value.trim();
  if (!title || !body) return status("Enter a title and story.");
  const { error } = await client.from("stories").insert({ user_id: currentUser.id, title, body });
  status(error ? error.message : "Story saved.");
  if (!error) { $("storyTitle").value = ""; $("storyText").value = ""; loadStories(); }
};
async function loadStories() {
  const { data, error } = await client.from("stories").select("id,title,body,created_at").order("created_at", { ascending: false });
  if (error) return status(error.message);
  $("stories").innerHTML = "";
  for (const story of (data || [])) {
    const el = document.createElement("div"); el.className = "story";
    const title = document.createElement("strong"); title.textContent = story.title;
    const body = document.createElement("div"); body.textContent = story.body;
    const del = document.createElement("button"); del.textContent = "Delete story";
    del.onclick = async () => { const { error } = await client.from("stories").delete().eq("id", story.id); status(error ? error.message : "Story deleted."); loadStories(); };
    el.append(title, body, del); $("stories").append(el);
  }
}
ready();
