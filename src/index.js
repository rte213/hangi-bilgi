const CHANNEL_ID = "UCIEXRxtny9USNBVG7mI4NJw";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Content-Type": "application/json"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    if (url.pathname !== "/videos") {
      return Response.json({ status: "ok", service: "Hangi Bilgi API" }, { headers });
    }

    try {
      const apiKey = env.YOUTUBE_API_KEY;
      if (!apiKey) throw new Error("API anahtarı tanımlanmamış.");

      const channelResponse = await fetch(
        `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${CHANNEL_ID}&key=${apiKey}`
      );
      const channelData = await channelResponse.json();
      if (!channelResponse.ok) throw new Error("YouTube kanal bilgisi alınamadı.");

      const uploads = channelData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
      if (!uploads) throw new Error("Kanalın video listesi bulunamadı.");

      const playlistResponse = await fetch(
        `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&playlistId=${uploads}&maxResults=50&key=${apiKey}`
      );
      const playlistData = await playlistResponse.json();
      if (!playlistResponse.ok) throw new Error("Video listesi alınamadı.");

      const ids = (playlistData.items || [])
        .map(item => item.contentDetails.videoId)
        .filter(Boolean);

      if (!ids.length) return Response.json({ videos: [] }, { headers });

      const videoResponse = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${ids.join(",")}&key=${apiKey}`
      );
      const videoData = await videoResponse.json();
      if (!videoResponse.ok) throw new Error("Video ayrıntıları alınamadı.");

      const videos = (videoData.items || []).map(video => {
        const duration = video.contentDetails.duration;
        const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
        const seconds = match
          ? Number(match[1] || 0) * 3600 +
            Number(match[2] || 0) * 60 +
            Number(match[3] || 0)
          : 0;

        return {
          id: video.id,
          title: video.snippet.title,
          description: video.snippet.description,
          publishedAt: video.snippet.publishedAt,
          thumbnail: video.snippet.thumbnails?.high?.url ||
                     video.snippet.thumbnails?.default?.url,
          url: `https://www.youtube.com/watch?v=${video.id}`,
          durationSeconds: seconds,
          type: seconds <= 180 ? "shorts_candidate" : "video"
        };
      });

      return Response.json({ videos }, { headers });
    } catch (error) {
      return Response.json(
        { error: error.message },
        { status: 500, headers }
      );
    }
  }
};
