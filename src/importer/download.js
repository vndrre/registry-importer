const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const https = require("node:https");
const { pipeline } = require("node:stream/promises");

function downloadZipWithRetry(url, retries = 3) {
  let attempt = 1;

  const runOnce = () =>
    new Promise((resolve, reject) => {
      const targetPath = path.join(
        os.tmpdir(),
        `registry-${Date.now()}-${Math.random().toString(16).slice(2)}.zip`
      );
      const file = fs.createWriteStream(targetPath);

      https
        .get(url, (res) => {
          if (res.statusCode !== 200) {
            file.destroy();
            fs.unlink(targetPath, () => {});
            reject(new Error(`HTTP ${res.statusCode}`));
            return;
          }

          const total = Number(res.headers["content-length"] || 0);
          let downloaded = 0;
          let lastPercent = -1;
          console.log("Downloading: started");

          res.on("data", (chunk) => {
            downloaded += chunk.length;
            if (total <= 0) return;
            const percent = Math.floor((downloaded / total) * 100);
            if (percent !== lastPercent && (percent % 2 === 0 || percent === 100)) {
              lastPercent = percent;
              console.log(`Downloading: ${percent}% (${downloaded} bytes)`);
            }
          });

          pipeline(res, file)
            .then(() => {
              console.log(`Downloading: done (${downloaded} bytes)`);
              resolve(targetPath);
            })
            .catch((err) => {
              fs.unlink(targetPath, () => {});
              reject(err);
            });
        })
        .on("error", (err) => {
          file.destroy();
          fs.unlink(targetPath, () => {});
          reject(err);
        });
    });

  return (async () => {
    // eslint-disable-next-line no-constant-condition
    while (true) {
      try {
        return await runOnce();
      } catch (err) {
        if (attempt >= retries) {
          throw new Error(`Download failed after ${retries} attempts: ${err.message}`);
        }
        console.error(`Download attempt ${attempt}/${retries} failed: ${err.message}`);
        await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
        attempt += 1;
      }
    }
  })();
}

module.exports = {
  downloadZipWithRetry
};

