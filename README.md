# Dog grooming shop

A 3D browser game about grooming dogs. Ten breeds so far, each of which you can turn around and brush until every knot is out.

```
npm install
npm run dev      # play locally
npm test         # brushing rules, detail settings and the dog's shape
npm run build    # the page and its dog models, in dist/
```

## How it fits together

- `src/dogs/breeds.ts` lists the measurements, coat and markings of each breed. `anatomy.ts` turns those into soft blobs for the body. The Golden Retriever in `golden.ts` is shaped by hand.
- `tools/sculpt.ts` melts the blobs into one smooth, jointed body. Run `npm run dogs` after changing any breed, or `npm run dogs -- corgi` for one; it rewrites `public/dogs/*.bin`.
- To add a dog, add an entry to `breeds.ts` and list it in `index.ts`.
- `src/furMaterial.ts` draws the fur as stacked see-through layers.
- `src/coat.ts` holds the brushing rules, with no drawing code.
- `src/quality.ts` removes fur layers, then resolution, when a device is slow. It gives the fur back if that bought no speed, because some phones hold pages to 30 frames a second.
- `src/dog.ts` moves the dog; `src/stage.ts` is the room, brush and floating fluff; `src/main.ts` handles input and the main loop.
