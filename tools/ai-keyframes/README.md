# Making a photo-real construction video for the time-lapse section

The site already ships with a construction sequence built from the brochure render.
For a fully photo-real version like an AI time-lapse, generate a video and swap it in.

1. In an image-to-video tool that supports a **start frame and an end frame**
   (for example Kling, Runway, Luma or Google Veo), upload:
   - start frame: `01-start-empty-plot.jpg`
   - end frame: `02-end-finished-building.jpg`
2. Prompt (adjust as needed):
   > Photorealistic construction time-lapse, fixed camera at street level. An empty
   > hoarded plot becomes a 5-storey residential apartment building: excavation,
   > RCC columns and slabs rising floor by floor with a yellow tower crane, block
   > masonry, scaffolding with green shade-net, plastering, then the finished white,
   > grey and wood-brown facade. Clouds and daylight move quickly. No people in
   > focus, no text, camera does not move.
3. Export 8–12 seconds, 1080p or higher, MP4.
4. From the project folder run:
   `tools/video-to-frames.sh path/to/video.mp4 96`
5. Rebuild (`npm run build`). The section reads `public/timelapse/manifest.json`,
   so the new frame count is picked up automatically.

Keep the "Illustrative construction sequence" note on the page if the video is AI-generated.
