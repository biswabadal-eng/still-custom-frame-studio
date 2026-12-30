export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") {
      return Response.json({ ok: true, service: "Still | Custom Frame Studio" }, { headers: { "Cache-Control": "no-store" } });
    }
    if (url.pathname === "/api/social-feed") {
      const items = [];
      const version = env.META_GRAPH_VERSION || "v23.0";
      const igId = env.INSTAGRAM_USER_ID;
      const igToken = env.INSTAGRAM_ACCESS_TOKEN;
      const pageId = env.FACEBOOK_PAGE_ID;
      const pageToken = env.FACEBOOK_PAGE_ACCESS_TOKEN;

      if (igId && igToken) {
        const endpoint = new URL(`https://graph.facebook.com/${version}/${encodeURIComponent(igId)}/media`);
        endpoint.searchParams.set("fields", "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp");
        endpoint.searchParams.set("limit", "12");
        endpoint.searchParams.set("access_token", igToken);
        const response = await fetch(endpoint, { headers: { "Accept": "application/json" } });
        const data = await response.json();
        if (!response.ok) return Response.json({ items: [], message: "Instagram feed could not be loaded. Check Meta permissions and access token." }, { status: 502 });
        for (const item of data.data || []) items.push({ ...item, source: "Instagram", permalink: item.permalink, media_url: item.media_type === "VIDEO" ? item.thumbnail_url || item.media_url : item.media_url });
      }

      if (pageId && pageToken) {
        const endpoint = new URL(`https://graph.facebook.com/${version}/${encodeURIComponent(pageId)}/posts`);
        endpoint.searchParams.set("fields", "id,message,full_picture,permalink_url,created_time,attachments{media_type,media,subattachments}");
        endpoint.searchParams.set("limit", "12");
        endpoint.searchParams.set("access_token", pageToken);
        const response = await fetch(endpoint, { headers: { "Accept": "application/json" } });
        const data = await response.json();
        if (!response.ok) return Response.json({ items: [], message: "Facebook feed could not be loaded. Check Page permissions and access token." }, { status: 502 });
        for (const post of data.data || []) {
          const attachment = post.attachments?.data?.[0];
          const mediaUrl = attachment?.media?.image?.src || post.full_picture;
          if (mediaUrl) items.push({ id: post.id, caption: post.message || "", media_type: attachment?.media_type === "video" ? "VIDEO" : "IMAGE", media_url: mediaUrl, thumbnail_url: mediaUrl, permalink: post.permalink_url, source: "Facebook", timestamp: post.created_time });
        }
      }

      items.sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
      return Response.json({ items: items.slice(0, 16), message: items.length ? "" : "Connect Instagram and Facebook API credentials in Cloudflare to show live posts." }, {
        headers: { "Cache-Control": "public, max-age=300", "Access-Control-Allow-Origin": "*" }
      });
    }
    return env.ASSETS.fetch(request);
  }
};
