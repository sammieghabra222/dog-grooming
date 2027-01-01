# Dog grooming shop

A 3D browser game about grooming dogs. Five dogs visit each day, from a shop list of eighteen. Follow each care card, keep the dog calm, and finish before the clock runs out. Upset dogs bark, and grumpy ones growl and then bite if you don't let go, which slows your hands for a while. Best scores are kept in the browser.

```
npm install
npm run dev      # play locally
npm test         # coat, mood and scoring rules, detail settings and the dog's shape
npm run build    # the page and its dog models, in dist/
```

To put it on AWS, sign in to the AWS CLI and run `tools/deploy.sh`. It creates or updates one Amplify Hosting app called `dog-grooming` and prints the address.

## How it fits together

- `src/dogs/breeds.ts` lists the measurements, coat and markings of each breed. `anatomy.ts` turns those into soft blobs for the body. The Golden Retriever in `golden.ts` is shaped by hand.
- `tools/sculpt.ts` melts the blobs into one smooth, jointed body. Run `npm run dogs` after changing any breed, or `npm run dogs -- corgi` for one; it rewrites `public/dogs/*.bin`.
- To add a dog, add an entry with its real height and weight to `breeds.ts` and list it in `index.ts`.
- `src/furMaterial.ts` draws the fur as stacked see-through layers.
- `src/coat.ts` holds what each tool does to the fur, with no drawing code.
- `src/game/rules.ts` has the steps, moods, bites and scoring; `visits.ts` has each breed's care card and who comes on which day; `save.ts` keeps best scores in the browser.
- `src/tools.ts` builds the tools, `src/sound.ts` makes every sound in code, and `src/ui.ts` fills the cards and dialogs.
- `src/quality.ts` removes fur layers, then resolution, when a device is slow. It gives the fur back if that bought no speed, because some phones hold pages to 30 frames a second.
- `src/dog.ts` moves the dog; `src/stage.ts` is the room and the floating bits; `src/main.ts` handles input and the main loop.
