// app/api/route/route.js
export async function GET(req) {
    const { searchParams } = new URL(req.url, 'http://localhost');
    const start = searchParams.get('start');
    const end = searchParams.get('end');
    const apiKey = process.env.NEXT_PUBLIC_ORS_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "ORS API key missing" }), { status: 500 });
    }
    const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${apiKey}&start=${start}&end=${end}`;
    try {
      const orsRes = await fetch(url);
      if (!orsRes.ok) {
        const errorText = await orsRes.text();
        return new Response(JSON.stringify({ error: "ORS error", details: errorText }), { status: 500 });
      }
      const data = await orsRes.json();
      return new Response(JSON.stringify(data), { status: 200 });
    } catch (e) {
      return new Response(JSON.stringify({ error: "Failed to fetch route", details: e.message }), { status: 500 });
    }
  }