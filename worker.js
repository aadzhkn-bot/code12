export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    const url = new URL(request.url);

    if (url.pathname === "/api") {
      try {
        await env.DB.prepare("CREATE TABLE IF NOT EXISTS store (id TEXT PRIMARY KEY, json TEXT)").run();

        if (request.method === "GET") {
          const row = await env.DB.prepare("SELECT json FROM store WHERE id = 'main'").first();
          const data = row ? JSON.parse(row.json) : {
            ad: "شركة كود 12 للبرمجيات وتصميم المواقع بإدارة المهندس علوش 07707853914",
            logo: "", apps: [], ctrlBtns: [], orders: []
          };
          return new Response(JSON.stringify(data), { headers: { ...cors, "Content-Type": "application/json" } });
        }

        if (request.method === "POST") {
          const body = await request.json();
          const row = await env.DB.prepare("SELECT json FROM store WHERE id = 'main'").first();
          let current = row ? JSON.parse(row.json) : {
            ad: "شركة كود 12 للبرمجيات وتصميم المواقع بإدارة المهندس علوش 07707853914",
            logo: "", apps: [], ctrlBtns: [], orders: []
          };

          if (body.action === "new_order") {
            if (!current.orders) current.orders = [];
            current.orders.unshift({
              id: Date.now(),
              buyerName: body.buyerName,
              buyerPhone: body.buyerPhone,
              appName: body.appName,
              appPrice: body.appPrice,
              date: new Date().toLocaleString("ar-IQ"),
              unread: true
            });
          } else if (body.action === "sync_admin") {
            current = { ...current, ...body.data };
          }

          await env.DB.prepare("INSERT OR REPLACE INTO store (id, json) VALUES ('main', ?)").bind(JSON.stringify(current)).run();
          return new Response(JSON.stringify({ ok: true, data: current }), { headers: { ...cors, "Content-Type": "application/json" } });
        }
      } catch (err) {
        return new Response(JSON.stringify({ ok: false, error: err.message }), {
          status: 500, headers: { ...cors, "Content-Type": "application/json" }
        });
      }
    }

    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response("CODE 12 Server Active", { headers: cors });
  }
};
