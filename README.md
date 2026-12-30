# DIOR — Essence of Luxury

Independent, unofficial fragrance concept by Tejas Visuals. No affiliation with Dior. All prices are illustrative INR amounts. Checkout runs in the browser and never collects payment, sends orders or stores personal details.

## Local setup

Use Node.js 22.12+ or Node 24 LTS with npm. From the folder containing package.json run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. On Windows use npm.cmd if your PowerShell execution policy blocks npm.ps1. To preview the release build run

```sh
npm run build
npm run preview
```

## Termux on Android

Use a current Termux installation. Copy the project into Termux home before installing dependencies. Shared Android storage may block executable files and npm links. For a project copied to Downloads/website run

```sh
pkg update
pkg install nodejs-lts
termux-setup-storage
mkdir -p ~/dior
cd ~/dior
cp -r ~/storage/downloads/website/{src,public,package.json,package-lock.json,index.html} .
node --version
npm ci
npm run dev -- --host 127.0.0.1
```

Grant storage access when Android asks. Open the printed address in Chrome on the phone. Keep Termux running. Use Ctrl+C to stop. If a native package is missing, check the Node version and run npm install --include=optional inside ~/dior. Do not reuse Windows node_modules.

## Static deployment

Run npm ci and npm run build in a clean checkout. Publish only dist/ with its folder structure intact. Vite uses a relative base for hosting at a domain or a project subpath. For Netlify or Cloudflare Pages use npm run build as the build command and dist as the output directory. For GitHub Pages upload dist as the Pages artifact in a Pages workflow. Use HTTPS and a host supporting byte ranges, video/mp4 and audio/mp4. Test a video request for 206 Partial Content and open the deployed site in a fresh tab. Opening index.html with file:// bypasses the required HTTP server.

## Media and controls

- src/scenes.js defines the seven color chapters, bottle positions, poster names and editorial time windows. The supplied landscape footage contains embedded copy, changing bottle shapes and visible ruby glitches. Selected portions, masks and color treatment reduce these artifacts. A few remain visible. Each chapter maps its chosen window to two viewport heights, with a short dissolve before the next. The last chapter leads into the gallery.
- The original MP4s were found in the project root. The running site needs only public/optimized, public/stills and public/audio. The web MP4 copies use H.264, 24 fps, a six-frame keyframe interval and fast start. The matching M4A files contain the supplied AAC tracks. Audio is optional and loops independently of seeking. The toggle starts off.
- Only neighboring scenes mount media. CurrentTime is bounded by metadata duration. While seeking, the controller keeps the newest target and waits for seeked. Buffered percentages measure media time ranges. A still covers initial decoding and failed requests. Retry reloads the affected clip.
- No portrait originals were supplied. For matched vertical edits, add MP4s with identical names and timing under public/optimized/portrait/ and rebuild. Check framing and adjust the art masks for any differently composed footage.
- Use the color dots or Menu to change chapter. Skip experience and Discover fragrance open the shop. Scroll up or choose the wordmark to return. Reduced motion, data saver and devices reporting 2 GB or less use posters. The bag, selected size and wishlist use localStorage when available.

## Verification

Check both landscape and portrait viewports. Scrub in both directions, pause, watch a dissolve, select each chapter and test sound after a tap. Block both resolutions of one clip to check Retry and enable reduced motion to verify poster mode. Change the gallery, save the fragrance, select a size, add multiple bottles, reload, edit the bag and complete demo checkout. Verify the empty bag afterward. Test on physical devices before publishing.

## 4K playback

Desktop and mobile start each video in 4K automatically. There is no quality selector. If a 4K file fails to load, only that clip falls back to 720p. Reduced motion, data saver and low-memory devices still use posters.

The seven files in public/optimized/4k/ are 3840 × 2160 H.264 upscales of 1280 × 720 footage. They retain the original 24 fps timeline. The conversion uses Lanczos resizing, light sharpening, the same corner repair as the HD files, and keyframes every eight frames. The 4K copies increase transfer size and decoding work. Include both directories when deploying.
