# Mathew Colin · Product design portfolio

This folder is the complete repository. It includes the project stories, images and videos. No sibling folders are needed.

## Preview and build

Use Node.js 22.16 or a compatible current LTS version. In this folder run `npm ci` once and `npm run dev` to edit with live updates. Open the address printed by Vite. Run `npm run build` to type-check and create dist, then `npm run preview` to inspect that build.

## Edit without changing React

- Open content/site.yml in a text editor. Change intro.bold for the homepage headline, intro.soft for the supporting text, contact details, about, career, process, toolkit and education. Preserve indentation. Other sections retained from the older portfolio are unused.
- Edit content/projects/<folder>/index.md for each story. Change order to sort the work, caption for the summary and categories to assign the UI design and Motion pages. For example, use `categories: [Case studies, UI design]` or `categories: [Motion]`. Keep the two lines of three dashes around the project fields. Put quotes around values containing a colon followed by a space.
- Below the second divider, use ## headings, ### subheadings, blank lines between paragraphs, bullet lists starting with a dash, **bold** and [links](https://example.com). The navigation follows the headings.
- Replace cover.webp with a landscape image, ideally 16 by 9. Add numbered images and MP4 videos in screens/. A label such as Launch teaser matches 01-launch-teaser.mp4. Unlisted files appear after listed ones. Missing screens stay hidden. Certinal films currently uses a generated title card and written story. Place cover.webp beside index.md and the approved film inside screens/.
- To add a project, duplicate a project folder, rename it using lowercase letters and dashes, replace its media and update index.md. New projects show their gallery after the final section. For custom placement, the placements table in src/main.tsx maps ordered media to chapter numbers starting from zero.
- Before publishing, review claims and client permissions. Remove any private files and notes from the source before making a repository public.

## GitHub and Vercel

Create a GitHub repository using this folder as the root. Commit package-lock.json along with the source and content. The included .gitignore excludes generated dependencies and builds. Import the repository in Vercel with the Vite preset, build command npm run build and output directory dist. Keep vercel.json for direct visits to projects, UI design, Motion, About and Contact. Check a preview deployment before publishing. Future edits can be made in GitHub and previewed through pull requests.
## Page navigation

Home opens with a text introduction above the project grid. Home and Work use All, Case studies and Motion. Playground experiments appear under All. Each story has its own /work/ URL based on its folder name.

Home, Work, Playground and About remain accessible from the header. Hover or focus a card to preview the first project video. Short chapters fill the available screen below the header. Longer chapters expand naturally. Lenis smooths mouse-wheel input and section links. Cross-document transitions run in supporting browsers. The reduced-motion preference disables easing and transitions.

## Add a Playground experiment

Playground starts with an interactive type study. The Certinal badge and PricePal icon fill the other two slots until you add your own images. Save a WebP, JPG, GIF or PNG in content/other-work and add an entry under other_work in content/site.yml. Each image also appears under Exploration on the homepage. Cards repeat staggered crops (5:4, 4:5, 1:1, 3:4, 4:3, 10:11) and open the full image when clicked.

    - title: Letterform study
      note: Typography
      image: letters.webp

    - title: Lettering study
      note: An afternoon of drawing letters
      image: lettering.webp

## Typography

DM Sans is bundled locally via @fontsource-variable/dm-sans. Adjust the shared type scale at the end of src/style.css. The Playground uses the same family, with variable weights from 400 to 700.

## About page

In content/site.yml, edit career entries to update the Experience rows. Set project to a project folder name such as fxdx for a cursor preview and a link in the expanded row. Set preview to a short description when the project has no cover. Hover over a role to expand it with a floating preview. On touch screens tap the row to expand it. Keyboard users can press Enter or Space. Edit process to update the timeline steps, descriptions and methods. The timeline follows the nearest step as you scroll. The loop flag identifies iterative stages.


## Layout and media

The data-edition attribute on the html element in index.html selects the design. Gallery (gallery) opens in light mode and offers two columns or one. Index (index) starts dark and offers a list with a live preview or a grid. On narrow screens both use a single column. Edit src/editions.css for layout and src/Collection.tsx for interactions and project-specific preview choices. The monochrome loading animation lives in src/homeIntro.css and src/homeIntro.ts.

Change projectTitle in each index.md for the project caption and name for the index label. Use a 16 by 9 poster. Certinal and PricePal use specific shots from screens, while the other cards use cover.webp. Add thumbnail.mp4, thumbnail.webm or thumbnail.gif next to index.md to loop a custom preview while the card is visible. A short silent H.264 MP4 works well. Commit the media with the repository so Vite and Vercel serve it. For external media, set thumbnail in the project metadata to a direct public file URL.

Replace public/Mathew-Colin-Resume.pdf to update the résumé. Check the phone number and portfolio link before deploying.
