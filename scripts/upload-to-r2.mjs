/**
 * Upload all Cloudinary media to Cloudflare R2.
 *
 * Prerequisites:
 *   1. Create an R2 bucket in Cloudflare dashboard (e.g. "cinemora-media")
 *   2. Create an R2 API token with read/write access
 *   3. Set these env vars (or create a .env.r2 file):
 *        R2_ACCOUNT_ID=your_cloudflare_account_id
 *        R2_ACCESS_KEY_ID=your_r2_access_key
 *        R2_SECRET_ACCESS_KEY=your_r2_secret_key
 *        R2_BUCKET_NAME=cinemora-media
 *
 * Usage:
 *   node scripts/upload-to-r2.mjs
 *
 * This script downloads each file from Cloudinary and uploads it to R2
 * with the correct content-type and cache headers.
 */

import { readFileSync } from "fs";
import { basename, extname } from "path";

const CLOUDINARY_BASE = "https://res.cloudinary.com/l7fgvttd";

// All media files to migrate — maps R2 key to Cloudinary path
const mediaFiles = {
  // === VIDEOS ===
  // Project showcase
  "videos/video-project-4.mp4": "/video/upload/v1783963870/cinemora/videos/video-project-4.mp4",
  "videos/spoken-wines.mp4": "/video/upload/v1783963867/cinemora/videos/spoken-wines.mp4",
  "videos/collegare.mp4": "/video/upload/v1783963331/cinemora/videos/collegare.mp4",
  // VSL
  "videos/vsl/vsl-video.mp4": "/video/upload/v1783963886/cinemora/videos/vsl/vsl-video.mp4",
  // Reels
  "videos/reels/let-me-start-with-the-truth.mp4": "/video/upload/v1783963557/cinemora/videos/reels/let-me-start-with-the-truth-for-25-years-i-built-brands-and-experiences-for-other-people-the-uk-government-amazon-abb-good-work-behind-the-scenes-never-my-name-on-the-door-then-i-became-the-investor.mp4",
  "videos/reels/reacting-to-a-female-entrepreneur-doing-millions.mp4": "/video/upload/v1783966660/cinemora/videos/reels/reacting-to-a-female-entrepreneur-doing-millions.mp4",
  "videos/reels/gym-s-v02.mp4": "/video/upload/v1783966635/cinemora/videos/reels/gym-s-v02.mp4",
  "videos/reels/2.mp4": "/video/upload/v1783963524/cinemora/videos/reels/2.mp4",
  "videos/reels/1.mp4": "/video/upload/v1783963519/cinemora/videos/reels/1.mp4",
  "videos/reels/p2-v02.mp4": "/video/upload/v1783963567/cinemora/videos/reels/p2-v02.mp4",
  // Long form
  "videos/long_form/d7rovsisfex299xgtllq.mp4": "/video/upload/v1783963333/cinemora/videos/long_form/d7rovsisfex299xgtllq.mp4",
  "videos/long_form/husband-wife-dynamic-horizontal.mp4": "/video/upload/v1783966444/cinemora/videos/long_form/husband-wife-dynamic-horizontal.mp4",
  "videos/long_form/rate-this-video-out-of-10.mp4": "/video/upload/v1783963365/cinemora/videos/long_form/rate-this-video-out-of-10.mp4",
  "videos/long_form/trial-inal.mp4": "/video/upload/v1783963377/cinemora/videos/long_form/trial-inal.mp4",
  // Real estate
  "videos/real_estate/800k-house.mp4": "/video/upload/v1783963382/cinemora/videos/real_estate/800k-house.mp4",
  "videos/real_estate/2-11-william-st-shellharbour.mp4": "/video/upload/v1783963412/cinemora/videos/real_estate/2-11-william-st-shellharbour.mp4",
  "videos/real_estate/36-carr-parade-unanderra.mp4": "/video/upload/v1783966503/cinemora/videos/real_estate/36-carr-parade-unanderra.mp4",
  "videos/real_estate/60a-princes-hwy-thirroul.mp4": "/video/upload/v1783966523/cinemora/videos/real_estate/60a-princes-hwy-thirroul.mp4",
  "videos/real_estate/coastal-love.mp4": "/video/upload/v1783963481/cinemora/videos/real_estate/coastal-love.mp4",
  "videos/real_estate/shellharbour-coming-soon.mp4": "/video/upload/v1783963510/cinemora/videos/real_estate/shellharbour-coming-soon.mp4",
  // Social media ads
  "videos/socia_media_ads/basic-video-3.mp4": "/video/upload/v1783966673/cinemora/videos/socia_media_ads/basic-video-3.mp4",
  "videos/socia_media_ads/dimo-macaron.mp4": "/video/upload/v1783963654/cinemora/videos/socia_media_ads/dimo-macaron.mp4",
  "videos/socia_media_ads/final-draft-v1.mp4": "/video/upload/v1783966709/cinemora/videos/socia_media_ads/final-draft-v1.mp4",
  "videos/socia_media_ads/final-draft-vid-2.mp4": "/video/upload/v1783966723/cinemora/videos/socia_media_ads/final-draft-vid-2.mp4",
  "videos/socia_media_ads/oou7hd9etqlty5qujjfc.mp4": "/video/upload/v1783963743/cinemora/videos/socia_media_ads/oou7hd9etqlty5qujjfc.mp4",
  "videos/socia_media_ads/toneface.mp4": "/video/upload/v1783966742/cinemora/videos/socia_media_ads/toneface.mp4",
  "videos/socia_media_ads/ybbslwc0a0hn6gpqq7ea.mp4": "/video/upload/v1783963862/cinemora/videos/socia_media_ads/ybbslwc0a0hn6gpqq7ea.mp4",
  // Talking head
  "videos/talking_head/sales-master-class.mp4": "/video/upload/v1792822876/cinemora/videos/talking_head/sales-master-class.mp4",
  "videos/talking_head/find-clients-who-need-your-service.mp4": "/video/upload/v1792822945/cinemora/videos/talking_head/find-clients-who-need-your-service.mp4",
  "videos/talking_head/digital-product-18k-monthly.mp4": "/video/upload/v1792823705/cinemora/videos/talking_head/digital-product-18k-monthly.mp4",
  "videos/talking_head/how-to-get-clients-linkedin-2026.mp4": "/video/upload/v1792823743/cinemora/videos/talking_head/how-to-get-clients-linkedin-2026.mp4",
  "videos/talking_head/how-to-get-clients-linkedin-masterclass.mp4": "/video/upload/v1792823768/cinemora/videos/talking_head/how-to-get-clients-linkedin-masterclass.mp4",

  // === IMAGES ===
  // Hero slides
  "images/hero/slides/iqrar-studios.png": "/image/upload/v1784420054/cinemora/images/hero/slides/iqrar-studios.png",
  "images/hero/slides/slide3.png": "/image/upload/v1783963301/cinemora/images/hero/slides/slide3.png",
  "images/hero/slides/slide4.png": "/image/upload/v1783963302/cinemora/images/hero/slides/slide4.png",
  "images/hero/slides/slide5.png": "/image/upload/v1783966417/cinemora/images/hero/slides/slide5.png",
  "images/hero/slides/slide6.png": "/image/upload/v1783963309/cinemora/images/hero/slides/slide6.png",
  "images/hero/slides/slide7.png": "/image/upload/v1783963311/cinemora/images/hero/slides/slide7.png",
  "images/hero/slides/slide8.png": "/image/upload/v1783966424/cinemora/images/hero/slides/slide8.png",
  // Branding
  "images/branding/cinemora-logo.png": "/image/upload/v1783963296/cinemora/images/branding/cinemora-logo.png",
  "images/branding/menu-lines.png": "/image/upload/v1783963297/cinemora/images/branding/menu-lines.png",
};

const CONTENT_TYPES = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

function getContentType(key) {
  const ext = extname(key).toLowerCase();
  return CONTENT_TYPES[ext] || "application/octet-stream";
}

async function main() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET_NAME || "cinemora-media";

  if (!accountId || !accessKeyId || !secretAccessKey) {
    console.error("\nMissing R2 credentials. Set these environment variables:");
    console.error("  R2_ACCOUNT_ID");
    console.error("  R2_ACCESS_KEY_ID");
    console.error("  R2_SECRET_ACCESS_KEY");
    console.error("  R2_BUCKET_NAME (optional, defaults to 'cinemora-media')\n");
    process.exit(1);
  }

  // Use the S3-compatible API endpoint
  const endpoint = `https://${accountId}.r2.cloudflarestorage.com`;

  let AwsClient;
  try {
    ({ AwsClient } = await import("aws4fetch"));
  } catch {
    console.error("\nInstall aws4fetch first:  npm install -D aws4fetch\n");
    process.exit(1);
  }

  const r2 = new AwsClient({
    accessKeyId,
    secretAccessKey,
    service: "s3",
    region: "auto",
  });

  const entries = Object.entries(mediaFiles);
  console.log(`\nMigrating ${entries.length} files from Cloudinary to R2 bucket "${bucket}"...\n`);

  let success = 0;
  let failed = 0;

  for (const [r2Key, cloudinaryPath] of entries) {
    const cloudinaryUrl = `${CLOUDINARY_BASE}${cloudinaryPath}`;
    const contentType = getContentType(r2Key);

    try {
      process.stdout.write(`  Downloading ${basename(r2Key)}...`);
      const downloadRes = await fetch(cloudinaryUrl);

      if (!downloadRes.ok) {
        console.log(` FAILED (Cloudinary ${downloadRes.status})`);
        failed++;
        continue;
      }

      const body = await downloadRes.arrayBuffer();
      const sizeMb = (body.byteLength / 1024 / 1024).toFixed(1);
      process.stdout.write(` ${sizeMb}MB → uploading to R2...`);

      const uploadUrl = `${endpoint}/${bucket}/${r2Key}`;
      const uploadRes = await r2.fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
        body,
      });

      if (uploadRes.ok) {
        console.log(" OK");
        success++;
      } else {
        const errText = await uploadRes.text();
        console.log(` FAILED (R2 ${uploadRes.status}: ${errText.slice(0, 100)})`);
        failed++;
      }
    } catch (err) {
      console.log(` ERROR: ${err.message}`);
      failed++;
    }
  }

  console.log(`\nDone! ${success} uploaded, ${failed} failed.\n`);

  if (failed > 0) {
    console.log("Re-run the script to retry failed uploads — already-uploaded files will be overwritten harmlessly.\n");
  }
}

main();
