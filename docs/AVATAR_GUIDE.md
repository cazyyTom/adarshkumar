# Your avatar, made of 66,000 dots: a free, step-by-step guide

This guide turns a selfie into the hero of the portfolio: your avatar drawn in glowing dots,
turning its head to follow the visitor's cursor. You don't need 3D software, and every tool
used has a free tier.

**Time:** about 45–60 minutes · **Cost:** ₹0 · **You need:** a Google account, a phone camera, this project.

---

## How it works (read this once)

You make **one short video**: your avatar turns its head **from looking left to looking
right**, on a **pure black background**. The site decodes that video into 60 still frames and
draws each frame with 66,000 dots. The cursor then picks the frame:

| Cursor on the screen | Frame shown | Avatar looks |
|---|---|---|
| Far left | first frame | toward the left |
| Centre | middle frame | at the visitor |
| Far right | last frame | toward the right |

When nobody moves the mouse, the head drifts slowly on its own. **Bright parts become dots,
black parts stay empty**, which is why the background must be black and the avatar well lit.

```
 selfie ──► avatar (Gemini) ──► first frame + last frame ──► video (Google Flow) ──► trim / shrink ──► assets/avatar/avatar.mp4
```

---

## Step 0 · The five rules that make it work

Every step below exists to follow these rules. If something looks wrong at the end, it's almost
always one of them.

1. **Pure black background.** Use solid #000000, with no floor, gradient, vignette or shadow.
2. **Same framing everywhere.** Head and shoulders, centred, in exactly the same size and
   position in every image and every video frame. The head fills about 60–70% of the height.
3. **Only the head moves.** The camera, shoulders and lighting stay still, and the avatar doesn't talk or blink.
4. **The first frame looks left and the last frame looks right**, toward the left and right edges
   of the *image*, as you see it on screen.
5. **Bright, even light on the avatar.** Dark hair or black clothes come out as gaps. Ask for
   light-coloured clothes and a soft rim light on the hair.

---

## Step 1 · Take a reference photo (5 min)

- Face the camera, with a neutral expression and mouth closed.
- Use soft, even light, like facing a window. Avoid harsh shadows.
- Use a plain background and include your shoulders in the shot.
- Hold the phone at eye level, not from below. Take 2–3 and pick the sharpest.

---

## Step 2 · Turn the photo into an avatar (10 min): Google Gemini, free

Gemini's image editing (the "Nano Banana" model) is free with a Google account, has a daily
limit, and is good at keeping the *same* character across several images.

1. Open **[gemini.google.com](https://gemini.google.com)** and sign in.
2. Attach your photo and paste this prompt (change the style words if you like):

```
Turn the person in this photo into a stylised 3D avatar that clearly looks like them.
Style: soft clay / Pixar-like 3D render, smooth skin, clean shapes.
Framing: head and shoulders, centred, facing the camera, neutral expression, mouth closed.
The head fills about two thirds of the image height.
Background: pure solid black (#000000), completely flat, no floor, no shadow, no gradient.
Lighting: bright soft studio light from the front plus a subtle rim light on the hair.
Clothing: light grey t-shirt (light colours only).
Landscape 16:9 image. No text, no logo, no watermark.
```

**Robotics flavour (optional):** add *"wearing a sleek light-grey engineering jacket"* or
*"with a thin wraparound tech visor across the eyes"*.

3. Regenerate until you like it. Then check: is the background *really* black, and is the
   avatar centred? Save it as **`avatar-center.png`**.

*Other free generators can do this too, such as ChatGPT's free image generation or Microsoft
Designer. Gemini is recommended because it is the best at keeping one face consistent across
edits, which matters in the next step.*

---

## Step 3 · Make the first and last frames (10 min)

These two images are what the video tool animates between. They must match **perfectly**
apart from the head's direction.

### 3a. The "looking left" frame
In the **same Gemini chat**, attach `avatar-center.png` and send:

```
Same avatar, same image size, same framing, same lighting, same clothes, same pure black
background. Change only one thing: the head is turned about 35 degrees so the avatar looks
toward the LEFT edge of the image. The shoulders still face the camera. 16:9, no text.
```

Save it as **`frame-first.png`**.

### 3b. The "looking right" frame: the mirror trick (recommended)
Don't generate it. **Flip `frame-first.png` horizontally.** You get a perfect "looking right"
frame with identical size, position and light, which AI tools rarely manage on their own.

- **Phone:** open the image in your gallery app → Edit → Rotate/Crop → Flip (mirror).
- **Browser:** [photopea.com](https://www.photopea.com) (free) → Image → Image Rotation → Flip Canvas Horizontal → File → Export as PNG.
- **Terminal:** `ffmpeg -i frame-first.png -vf hflip frame-last.png`

Save it as **`frame-last.png`**.

> Flipping also mirrors your hair parting or any logo on your clothes. In a dot portrait
> nobody notices, but if it bothers you, generate the right-hand frame with the 3a prompt
> (saying RIGHT) and compare the two carefully.

### 3c. Quick check
Open both images and switch between them quickly. The shoulders and the background should not
jump. If they do, regenerate step 3a.

---

## Step 4 · Turn the two frames into a video (10 min)

You want a short clip that starts exactly on `frame-first.png` and ends exactly on
`frame-last.png`. In video tools this feature is called **"start and end frame"**, **"first
and last frame"** or **"frames to video"**.

### Recommended: Google Flow (free daily credits)
Flow's free plan includes daily credits and the **Frames to Video** feature (Veo 3.1).

1. Open **[labs.google/flow](https://labs.google/flow)** and sign in with the same Google account.
2. Create a new project and choose **Frames to Video**.
3. Upload **`frame-first.png`** as the first frame and **`frame-last.png`** as the last frame.
4. Set the aspect ratio to **16:9 (landscape)**, to match your images.
5. Paste this prompt:

```
Static, locked-off camera. The character slowly and smoothly turns their head from looking
left to looking right in one continuous motion at constant speed. The shoulders and body stay
completely still. No blinking, no talking, no facial expression change, no camera movement,
no zoom. The background stays pure solid black the whole time. No text.
```

6. Generate. Make 2 versions if your credits allow, and keep the smoothest one.
7. Download it as MP4. Flow may add sound to the clip. That doesn't matter, because the site
   ignores sound and we strip it in step 5.

If Flow says it's busy, try again later. Free generations can be limited at peak times.

### Free alternatives with start and end frames
| Tool | Where | Free tier | Watch out for |
|---|---|---|---|
| **Kling AI** | [kling.ai](https://kling.ai) → Image to Video → add start and end frame | Free credits for new and non-paying users (the amount changes, so check the pricing page) | Free videos may have a **watermark**, which turns into dots. Crop it out in step 5. |
| **Wan 2.2 First-Last-Frame** (open source) | [Hugging Face Space](https://huggingface.co/spaces/multimodalart/wan-2-2-first-last-frame) | Free on Hugging Face's shared GPUs with a free account; quota-limited | Can queue, or show "Runtime error" when the Space is down. Try a duplicate Space or come back later. |
| **Luma Dream Machine** | [lumalabs.ai](https://lumalabs.ai) → Keyframes | Has a free tier, but it's unclear whether keyframes are included | Check before uploading. |

### About Higgsfield
Higgsfield's own help centre lists **Start & End Frame control as a paid-plan feature**, so
it can't do this step for free. If you have a paid plan, use the same two frames and the same
prompt there.

---

## Step 5 · Check and shrink the video (5–10 min)

### Checklist: watch your clip and tick each one
- [ ] It starts looking **left** and ends looking **right**, in one smooth move.
- [ ] The camera never moves, zooms or shakes.
- [ ] The background is black the whole time, with no watermark, logo or text anywhere.
- [ ] No blinking or mouth movement (small amounts are OK).
- [ ] It's 3–10 seconds long.

### Clean it up with ffmpeg (free; one command does everything)
Install it once with `sudo apt install ffmpeg`. Then, in the folder with your download:

```bash
ffmpeg -i flow-download.mp4 -an -vf "scale=-2:720" -c:v libx264 -crf 23 -pix_fmt yuv420p -movflags +faststart avatar.mp4
```

This removes the sound (`-an`), resizes to 720p, and saves a small H.264 MP4 that every
browser can play. Aim for **under 3 MB**, because visitors watch the loader count while it downloads.

Add only the fixes you need, inside the `-vf "..."` part, separated by commas:

| Problem | Add to `-vf` | Example |
|---|---|---|
| Extra seconds at the start or end | *(not a filter)* add `-ss 0.5 -to 6.0` before `-i` | keeps 0.5 s to 6.0 s |
| Head turns right→left instead | `reverse` | `-vf "reverse,scale=-2:720"` |
| Watermark in a corner | `crop=iw*0.9:ih*0.9:iw*0.05:ih*0.05` | trims 5% off every edge |
| Background is dark grey, not black | `eq=brightness=-0.05:contrast=1.25` | pushes greys to black |

**No terminal?** Free online and desktop editors can trim, crop and export MP4 too, for
example [ezgif.com/video-cutter](https://ezgif.com/video-cutter), Clipchamp or CapCut. Export
as **MP4 (H.264)** with no audio if the option exists.

---

## Step 6 · Put it on the site (2 min)

1. Copy the file to **`assets/avatar/avatar.mp4`** in this project.
2. **Preview it first, without changing any code.** Start the server and open the test URL:

   ```bash
   python3 -m http.server 8000
   ```
   then visit **http://localhost:8000/?video=assets/avatar/avatar.mp4**

   (The `?video=` shortcut only works on localhost.)
3. Happy with it? In **`index.html`**, find the hero section and fill in the empty attribute:

   ```html
   data-video="assets/avatar/avatar.mp4"
   ```
4. Reload **http://localhost:8000**. The loader counts the download and then decodes the
   frames. The dots fly from the ring into your avatar, and moving the mouse turns your head.

To go back to the 3D bust, empty `data-video` again (`data-video=""`).

---

## Step 7 · Fine-tune (optional)

All the settings are at the top of **`js/hero-video.js`**:

```js
export const VIDEO = {
  frames: 60,      // frames sampled from the video: more = smoother turn, slower load
  height: 4.7,     // height of the video frame in the scene (4.7 = full screen height on desktop)
  offsetY: 0,      // move the avatar up (+) or down (−)
  reverse: false,  // true if the head turns AWAY from the cursor
  relief: 0.35,    // fake depth from brightness: 0 = flat card, 0.6 = strong
  maxSide: 256,    // resolution each frame is sampled at
  brightness: 1,   // overall dot brightness (0.6 dimmer … 1.4 brighter)
};
```

| You see | Change |
|---|---|
| Avatar too big or cut off at the top | lower `height` (try `4.2`) or set `offsetY: -0.2` |
| Avatar too small | raise `height` (try `5.4`) |
| Head looks the opposite way from the cursor | `reverse: true` |
| Too bright or too dim | `brightness: 0.8` / `1.2` |
| Turn looks steppy | `frames: 90` (loads a little slower) |
| Fine facial detail looks mushy | `maxSide: 320` |

---

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Loader says **"Could not load / Refresh to try again"** | Wrong path, or a format the browser can't play | Check the file is at `assets/avatar/avatar.mp4`, then re-export with the step 5 command. |
| A **rectangle of faint dots** fills the frame | The background isn't dark enough | Use the `eq=` fix from step 5, or regenerate with "pure solid black background". |
| **Hair or clothes are missing** | They're too dark, and dark becomes empty | Regenerate the avatar with lighter clothes and "rim light on hair", or raise `brightness`. |
| **The face changes** halfway through the turn | The video AI drifted | Use a smaller turn angle (25–30°), regenerate, and pick the most stable version. |
| **Flicker or jumps** while moving the mouse | Blinking or fast motion in the video | Regenerate with "slow, constant speed, no blinking", then use `frames: 90`. |
| **Dots in a corner** | A watermark | Crop it out (step 5). |
| Head turns the **wrong way** | The frames are in the opposite order | Set `reverse: true`, or use the `reverse` filter in ffmpeg. |

---

## Plan B: keep it truly 3D, from a single image

If you would rather keep the real 3D head (the dots catch light from every angle and the head
rotates in 3D), you can turn `avatar-center.png` from step 2 into a 3D model for free:

1. Open a **TRELLIS** image-to-3D Space on Hugging Face, for example
   [trellis-community/TRELLIS](https://huggingface.co/spaces/trellis-community/TRELLIS).
2. Upload `avatar-center.png`, click **Generate**, then **Extract GLB** and download it.
   It can take 2–5 minutes. Free Spaces sometimes sleep or queue.
3. Save it as `assets/model/adarsh.glb`. In `index.html`, keep `data-video=""` and set
   `data-model="assets/model/adarsh.glb"`. In `js/hero.js` → `MODEL`, set `accent: null`.

The video route is easier to get looking right; Plan B is worth trying if you like tinkering.

---

## A note on privacy

Steps 2–4 upload your face to third-party services (Google, Kling, Hugging Face Spaces, …).
Each has its own terms about how uploads are stored and used, so skim them before you upload
anything. The final video lives only in your project, and visitors download just
`avatar.mp4`.

---

### Sources used for the free-tier details (checked December 2026; these change often)
- Google Flow free plan with daily credits and Frames to Video: [labs.google/flow](https://labs.google/flow), [Flow pricing overview](https://wavespeed.ai/blog/cost-and-billing/google-flow-pricing-2026/)
- Gemini image editing free for all users, consistent characters: [Google Developers blog](https://developers.googleblog.com/en/introducing-gemini-25-flash-image/), [Gemini Apps help](https://support.google.com/gemini/answer/14286560)
- Higgsfield Start & End Frame needs a paid plan: [Higgsfield help centre](https://higgsfield.ai/creator-hub/help-center/plans/what-does-the-free-plan-include)
- Kling free credits and start/end frames: [Kling AI pricing guide](https://eesel.ai/blog/kling-ai-pricing), [Magic Hour on Kling credits](https://magichour.ai/blog/kling-ai-pricing)
- Wan 2.2 first/last frame Space: [multimodalart/wan-2-2-first-last-frame](https://huggingface.co/spaces/multimodalart/wan-2-2-first-last-frame)
- Luma keyframes: [TechCrunch](https://techcrunch.com/2025/12/18/luma-releases-a-new-ai-model-that-lets-users-generate-a-video-from-a-start-and-end-frame), [Luma pricing overview](https://magichour.ai/blog/luma-dream-machine-pricing)
- TRELLIS image-to-3D: [trellis-community/TRELLIS](https://huggingface.co/spaces/trellis-community/TRELLIS)
