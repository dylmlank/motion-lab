// Playwright snippet (run through the Playwright MCP with the dev server on :5179).
// Draws Dylan's own branded phone screen using the site's loaded fonts and saves it as the
// texture for the hero phone (tools/textures/studio-mobile.png, 780x1688 = 390x844 at 2x).
async (page) => {
  await page.setViewportSize({ width: 780, height: 1688 });
  await page.goto('http://localhost:5179/');
  await page.waitForTimeout(2500);
  await page.evaluate(() => {
    document.body.innerHTML = `
      <div id="screen">
        <div class="bar"><span><b></b>Dylan Lankford</span><i></i></div>
        <p class="kick">Websites + AI setups</p>
        <h1><span>Dylan</span><span class="o">Lankford</span></h1>
        <p class="sub">Websites and AI setups for local businesses.</p>
        <div class="chips"><span>From $799</span><span>Live in 1–2 weeks</span><span>Issaquah, WA</span></div>
        <a class="btn">Call / text</a>
        <a class="btn btn--ghost">See the work ↓</a>
        <p class="foot">14 projects · Real clients, examples and free demos</p>
      </div>`;
    const s = document.createElement('style');
    s.textContent = `
      html, body { margin: 0; background: #0c0b0a; }
      .grain, .cursor { display: none !important; }
      #screen { zoom: 2; width: 390px; height: 844px; box-sizing: border-box; padding: 64px 26px 30px; color: #efe7d6;
        background: radial-gradient(120% 60% at 80% 18%, rgb(255 90 31 / 0.28), transparent 60%), #0c0b0a;
        font-family: 'JetBrains Mono Variable', monospace; display: flex; flex-direction: column; }
      .bar { display: flex; justify-content: space-between; align-items: center; font-family: Anton, sans-serif; font-size: 19px; }
      .bar b { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #ff5a1f; margin-right: 8px; vertical-align: middle; }
      .bar i { width: 22px; height: 12px; border-top: 2px solid #efe7d6; border-bottom: 2px solid #efe7d6; }
      .kick { margin: 70px 0 10px; color: #ff5a1f; font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; }
      h1 { margin: 0; font-family: Anton, sans-serif; font-weight: 400; font-size: 96px; line-height: 0.9; text-transform: uppercase; display: grid; }
      h1 .o { color: #ff5a1f; font-size: 78px; }
      .sub { margin: 22px 0 18px; font-size: 15px; line-height: 1.5; color: rgb(239 231 214 / 0.8); }
      .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: auto; }
      .chips span { border: 1px solid rgb(239 231 214 / 0.25); border-radius: 999px; padding: 7px 12px; font-size: 12px; }
      .btn { display: block; text-align: center; padding: 16px; border-radius: 999px; background: #ff5a1f; color: #1b1713; font-weight: 700; font-size: 16px; margin-top: 12px; }
      .btn--ghost { background: transparent; color: #efe7d6; border: 1.5px solid rgb(239 231 214 / 0.4); }
      .foot { margin: 18px 0 0; text-align: center; font-size: 11px; color: rgb(239 231 214 / 0.5); }`;
    document.head.appendChild(s);
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'E:/motion-lab/tools/textures/studio-mobile.png' });
  return 'ok';
}
