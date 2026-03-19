import express from "express";
import puppeteer from "puppeteer";

const app = express();

app.use(express.json({ limit: "10mb" }));

app.post("/generate-card", async (req, res) => {
  let browser;

  try {
    const { html } = req.body;

    if (!html) {
      return res.status(400).json({ error: "Missing html" });
    }

    browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox"]
    });

    const page = await browser.newPage();

    await page.setViewport({
      width: 1080,
      height: 1350,
      deviceScaleFactor: 1
    });

    await page.setContent(html, {
      waitUntil: "domcontentloaded"
    });

    await new Promise(resolve => setTimeout(resolve, 500));

    const image = await page.screenshot({
      type: "png"
    });

    res.setHeader("Content-Type", "image/png");
    return res.send(image);

  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Failed to generate image",
      details: err.message
    });
  } finally {
    if (browser) {
      await browser.close();
    }
  }
});

app.listen(3000, () => {
  console.log("PNG generator running on http://localhost:3000");
});