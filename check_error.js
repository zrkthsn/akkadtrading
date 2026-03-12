import puppeteer from 'puppeteer';

(async () => {
    try {
        const browser = await puppeteer.launch({ 
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();
        
        // Listen for console errors
        page.on('pageerror', error => {
            console.log("PAGE ERROR:", error.message);
        });

        page.on('console', msg => {
            if (msg.type() === 'error') {
                console.log("CONSOLE ERROR:", msg.text());
            }
        });

        console.log("Navigating to http://localhost:3000/accessories...");
        await page.goto('http://localhost:3000/accessories', { waitUntil: 'networkidle2', timeout: 30000 });
        
        // Wait a bit for React to render
        await new Promise(r => setTimeout(r, 2000));

        // Check for error boundary text
        const pageContent = await page.evaluate(() => document.body.innerText);
        console.log("--- PAGE CONTENT START ---");
        console.log(pageContent.substring(0, 500));
        console.log("--- PAGE CONTENT END ---");
        
        const hasStabilityAlert = pageContent.includes('STABILITY ALERT');
        console.log("Has 'STABILITY ALERT' text:", hasStabilityAlert);

        await browser.close();
    } catch (err) {
        console.error("Puppeteer error:", err);
    }
})();
