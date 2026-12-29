/* Start a headless browser with software WebGL, for the screenshot tools. */
const { chromium } = require('playwright');
const gl = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
module.exports = async () => {
  try {
    let sc = require('@sparticuz/chromium'); sc = sc.default || sc;
    return await chromium.launch({ executablePath: await sc.executablePath(), args: sc.args.concat(gl), headless: true });
  } catch (e) {
    return chromium.launch({ args: gl, headless: true }); /* needs: npx playwright install chromium */
  }
};
