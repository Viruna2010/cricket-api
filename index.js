export default {
  async fetch(request, env, ctx) {
    
    // =========================================================================
    // 🔴 අද යන මැච් එකේ Cricbuzz ලින්ක් එක 🔴
    // =========================================================================
    const MATCH_URL = "https://www.cricbuzz.com/live-cricket-scores/163013/sl-vs-ind-1st-test-india-tour-of-sri-lanka-2026";
    // =========================================================================

    // -------------------------------------------------------------------------
    // මින් පහළ තියෙන කෝඩ් එක වෙනස් කරන්න ඕනේ නෑ! 
    // -------------------------------------------------------------------------

    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,HEAD,POST,OPTIONS",
      "Access-Control-Max-Age": "86400",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (!MATCH_URL) {
      return new Response(JSON.stringify({ error: "Cricbuzz URL එකක් දාලා නෑ බන්!" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders }
      });
    }

    try {
      const cbResponse = await fetch(MATCH_URL, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
      });
      const html = await cbResponse.text();

      // Regex පාවිච්චි කරලා අකුරු ටික කඩාගන්නවා 
      const scoreMatch = html.match(/class="cb-font-20 text-bold">([^<]+)<\/div>/) || html.match(/class="cb-font-20 text-bold">([^<]+)<\/span>/);
      const statusMatch = html.match(/class="cb-text-live">([^<]+)<\/div>/) || html.match(/class="cb-text-complete">([^<]+)<\/div>/) || html.match(/class="cb-text-stumps">([^<]+)<\/div>/);
      const headerMatch = html.match(/class="cb-nav-hdr[^>]*>([^<]+)</);

      let scoreString = scoreMatch ? scoreMatch[1].trim() : "Score Not Live";
      let status = statusMatch ? statusMatch[1].trim() : "";
      let team = headerMatch ? headerMatch[1].split('-')[0].trim() : "TEAM";

      // ලකුණුයි ඕවරයි වෙන් කරනවා
      let mainScore = scoreString;
      let overs = "";
      if (scoreString.includes('(')) {
        let parts = scoreString.split('(');
        mainScore = parts[0].trim();
        overs = parts[1].replace(')', '').trim();
      }

      // JSON එකක් විදියට එළියට දෙනවා
      return new Response(JSON.stringify({
        team: team,
        score: mainScore,
        overs: overs,
        status: status,
        raw_text: scoreString
      }), {
        headers: { "Content-Type": "application/json", ...corsHeaders }
      });

    } catch (err) {
      return new Response(JSON.stringify({ error: "Scraping අවුලක් ගියා!" }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders }
      });
    }
  }
};
