# Image credits

All sample photos are from [Unsplash](https://unsplash.com), downloaded resized through [Lorem Picsum](https://picsum.photos) (which serves Unsplash photos), on 2026-12-05. They are used under the [Unsplash License](https://unsplash.com/license): free to use, no permission or attribution required (credited here anyway). No photo shows an identifiable person.

**`logo.png` is not a photo and is not from Unsplash.** It is an original placeholder icon made for this project: a blue circle with a white speech bubble and three dots, drawn programmatically. It is not the Telegram logo and does not copy Telegram artwork. It is used on the Welcome screen, in the chat list title, and as the app icon, adaptive icon, splash image and favicon.

Media: 1080 px on the long side. Avatars: 256 × 256, center-cropped.

| File | Subject | Photographer | Original | Picsum id |
|---|---|---|---|---|
| media/coast-forest.jpg | Coast and forest | p j (@pjrvs); Lorem Picsum lists "Paul Jarvis" | https://unsplash.com/photos/6J--NXulQCs | 10 |
| media/snowy-mountains.jpg | Snowy mountains | Go Wild | https://unsplash.com/photos/V0yAek6BgGk | 29 |
| media/canal-town.jpg | Canal town | Linh Nguyen | https://unsplash.com/photos/agkblvPff5U | 164 |
| media/sunset-field.jpg | Sunset over a field | Kenneth Thewissen | https://unsplash.com/photos/D76DklsG-5U | 110 |
| media/puppies-grass.jpg | Two dogs on grass (portrait crop) | Noel Lopez (@noellopez) | https://unsplash.com/photos/BjelfpszQDw | 169 |
| media/pelican-pier.jpg | Pelican on a pier | Yair Hazout | https://unsplash.com/photos/Y-eIZ3g8_ko | 244 |
| media/tea-pot.jpg | Tea pot | Vee O | https://unsplash.com/photos/hGO27G5tZJ8 | 225 |
| media/coffee-cup.jpg | Coffee cup | Carli Jeen (@carlijeen); Lorem Picsum lists "Carli Jean" | https://unsplash.com/photos/UWRqlJcDCXA | 431 |
| media/salad-bowl.jpg | Salad bowl | Monstruo Estudio | https://unsplash.com/photos/lQy6mHZ7fYk | 488 |
| media/pink-flowers.jpg | Pink flowers | Arvee Marie | https://unsplash.com/photos/YnfGtpt2gf4 | 106 |
| media/vintage-camera.jpg | Vintage camera | Nicola Perantoni | https://unsplash.com/photos/irUQaBK3ydI | 250 |
| media/green-hills.jpg | Green hills | Aleksandra Boguslawska | https://unsplash.com/photos/c54ZhWDLEDo | 287 |
| avatars/design-desk.jpg | Desk flat lay (group «فريق التصميم») | Aleks Dorohovich | https://unsplash.com/photos/nJdwUHmaY8A | 20 |
| avatars/red-coffee.jpg | Coffee on red (group «بحث التخرج») | Justin Leibow | https://unsplash.com/photos/ZJsseAxEcqM | 63 |
| avatars/laptop-desk.jpg | Laptop on a desk (channel Tech Digest) | Nadir Balcikli | https://unsplash.com/photos/wE9nUW7tMmk | 119 |
| avatars/waterfall.jpg | Waterfall (channel «نشرة الطقس») | p j (@pjrvs); Lorem Picsum lists "Paul Jarvis" | https://unsplash.com/photos/NYDo21ssGao | 15 |
| avatars/raspberries.jpg | Raspberries (contact ليلى حداد) | Ben Moore | https://unsplash.com/photos/pJILiyPdrXI | 102 |
| avatars/bear.jpg | Bear (contact عمر الشامي) | Thomas Lefebvre | https://unsplash.com/photos/aRXPJnXQ9lU | 433 |
| avatars/highland-cow.jpg | Highland cow (contact Emma Clarke) | Elias Carlsson | https://unsplash.com/photos/wSb8d-ke5-4 | 200 |

## Verification (2026-12-05)

1. **Lorem Picsum metadata:** each Picsum id above was re-queried at `https://picsum.photos/id/<id>/info`. The `author` and `url` fields match this table for all 19 photos. The files were downloaded from `https://picsum.photos/id/<id>/<w>/<h>.jpg`, so the id identifies the source photo.
2. **Unsplash pages:** each original URL was opened. All 19 load and show "Free to use under the Unsplash License".
   - The photographer names match, with two differences in how the name is displayed:
     - Unsplash shows "p j" (@pjrvs) where Picsum says "Paul Jarvis";
     - Unsplash shows "Carli Jeen" (@carlijeen) where Picsum says "Carli Jean".

     Both forms are listed in the table above.
   - The subjects match the files (the Unsplash page calls the pier birds "cormorants or pelicans").
   - Direct `curl` requests to Unsplash get a bot challenge (HTTP 401), so the pages were read through a web fetch.
3. **Replaced photo:** `media/black-dog.jpg` (Picsum 237, credited to André Spieker, `unsplash.com/photos/8wTPqxlnKM4`) could not be traced, because its Unsplash page returns **HTTP 404**. It was replaced by `media/puppies-grass.jpg` (Picsum 169, verified as above) and the file was deleted.
4. **Files:** dimensions as stated (media 1080 px long side, one portrait 810 × 1080; avatars 256 × 256), 5–213 KB each. No GPS tags in the EXIF metadata. Each file is used by the seed or the registry (`src/data/assets.ts`), which `tests/media.test.ts` checks.

## Re-check (2026-12-08)

- **Metadata:** `https://picsum.photos/id/<id>/info` was queried again for all 19 photos. The `author` and `url` fields still match this table.
- **Files:** each local file was compared with the Picsum image of the same id downloaded at the same size, using a 64-bit perceptual (difference) hash. All 19 matched exactly (distance 0).
- **License:** the [Unsplash License](https://unsplash.com/license) page was read again. It allows copying, modifying and distributing the photos, commercially or not, without attribution; it excludes selling unaltered copies and compiling the photos into a similar or competing service. Neither applies here.
- The individual Unsplash photo pages could not be reopened on this date (the site answered HTTP 429, too many requests); the page check above is from 2026-12-05.
