// Cloudflare Pages Function.
// Configure PLAYER_API_URL and PLAYER_API_KEY as server-side environment variables
// only after obtaining an authorized provider and confirming its documented contract.
// PLAYER_API_URL must contain the literal placeholder {id}, e.g. https://provider.example/v1/player/{id}
// Provider response contract expected by this adapter:
// { "success": true, "player": { "id":"...", "name":"...", "level":..., "rank":"...", "region":"...", "clan":"...", "collection":"...", "season":"..." } }

const DEMO_ID = "1234567890";

export async function onRequestGet({ request, env, params }) {
  const id = String(params.id || "");
  if (!/^\\d{6,15}$/.test(id)) {
    return json({ success: false, message: "Invalid Player ID. Enter 6–15 digits." }, 400);
  }

  // Explicitly fictional preview data; never represents a real account.
  if (id === DEMO_ID && env.ENABLE_DEMO !== "false") {
    return json({
      success: true,
      demo: true,
      player: {
        id: DEMO_ID,
        name: "SAMPLE PLAYER",
        level: 75,
        rank: "Crown (Sample)",
        region: "BD (Sample)",
        clan: "DEMO SQUAD",
        collection: "Sample only",
        season: "Demo season",
        updatedAt: new Date().toISOString()
      }
    });
  }

  if (!env.PLAYER_API_URL || !env.PLAYER_API_KEY) {
    return json({
      success: false,
      message: "Live lookup is not configured yet. The site is ready for an authorized API provider."
    }, 503);
  }

  try {
    const endpoint = env.PLAYER_API_URL.replace("{id}", encodeURIComponent(id));
    const upstream = await fetch(endpoint, {
      headers: {
        "Authorization": `Bearer ${env.PLAYER_API_KEY}`,
        "Accept": "application/json"
      }
    });
    if (!upstream.ok) {
      return json({ success: false, message: "The profile provider could not complete this lookup." }, 502);
    }
    const raw = await upstream.json();
    if (!raw || raw.success !== true || !raw.player) {
      return json({ success: false, message: "No public profile data was returned for this ID." }, 404);
    }

    // Allow-list only non-sensitive public gaming fields.
    const p = raw.player;
    const player = {
      id: String(p.id || id),
      name: p.name || null,
      level: p.level ?? null,
      rank: p.rank || null,
      region: p.region || null,
      clan: p.clan || null,
      collection: p.collection ?? null,
      season: p.season || null,
      updatedAt: new Date().toISOString()
    };
    return json({ success: true, demo: false, player });
  } catch {
    return json({ success: false, message: "Lookup service error. Please try again later." }, 502);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff"
    }
  });
}
