// Same-origin bridge to the trusted Firebase Admin score writer.
// The browser sends only its verified central ESI token; no second sign-in is required.
const SCORE_FUNCTION_URL = "https://us-central1-project-76067.cloudfunctions.net/submitSinglePlayerScore";

function reply(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

export async function onRequest({ request }) {
  if (request.method !== "POST") {
    return reply({ error: "Method not allowed." }, 405);
  }

  const origin = request.headers.get("Origin");
  if (origin) {
    try {
      if (new URL(origin).host !== new URL(request.url).host) {
        return reply({ error: "Origin not allowed." }, 403);
      }
    } catch (_) {
      return reply({ error: "Origin not allowed." }, 403);
    }
  }

  const authorization = request.headers.get("Authorization") || "";
  if (!/^Bearer\s+\S+/i.test(authorization)) {
    return reply({ error: "Sign in to your ESI account first." }, 401);
  }

  let payload;
  try {
    payload = await request.json();
  } catch (_) {
    return reply({ error: "The completed quiz result is invalid." }, 400);
  }

  try {
    const upstream = await fetch(SCORE_FUNCTION_URL, {
      method: "POST",
      headers: {
        "Authorization": authorization,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    const data = await upstream.json().catch(() => ({
      error: "The secure leaderboard service is temporarily unavailable."
    }));
    return reply(data, upstream.status);
  } catch (_) {
    return reply({ error: "The secure leaderboard service is temporarily unavailable." }, 503);
  }
}
