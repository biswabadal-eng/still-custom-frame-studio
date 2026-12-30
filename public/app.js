document.getElementById("year").textContent = new Date().getFullYear();

async function loadSocialGallery() {
  const gallery = document.getElementById("social-gallery");
  const note = document.getElementById("social-note");
  try {
    const response = await fetch("/api/social-feed", { headers: { "Accept": "application/json" } });
    const payload = await response.json();
    if (!response.ok || !Array.isArray(payload.items) || payload.items.length === 0) {
      gallery.innerHTML = '<p class="gallery-state">Our latest creations will appear here once social accounts are connected.</p>';
      if (payload.message) note.textContent = payload.message;
      return;
    }
    gallery.replaceChildren();
    for (const item of payload.items) {
      if (!item.media_url) continue;
      const link = document.createElement("a");
      link.className = "social-card";
      link.href = item.permalink || "#social";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      const media = item.media_type === "VIDEO" ? document.createElement("video") : document.createElement("img");
      media.src = item.media_type === "VIDEO" && item.thumbnail_url ? item.thumbnail_url : item.media_url;
      media.alt = item.caption || "Still frame creation";
      if (media.tagName === "VIDEO") { media.controls = true; media.preload = "none"; }
      link.append(media);
      const label = document.createElement("span");
      label.textContent = (item.source || "Social") + (item.caption ? " · " + item.caption.slice(0, 85) : "");
      link.append(label);
      gallery.append(link);
    }
  } catch {
    gallery.innerHTML = '<p class="gallery-state">Social gallery is temporarily unavailable.</p>';
  }
}
loadSocialGallery();
