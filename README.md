# Dog grooming shop

A 3D browser game about grooming dogs. This first step has one dog: Biscuit, a Golden Retriever you can turn around and brush until every knot is out.

```
npm install
npm run dev      # play locally
npm test         # brushing rules, detail settings and the dog's shape
npm run build    # one self-contained page in dist/
```

## How it fits together

- `src/dogs/` describes each breed as data: soft blobs for the body, fur length, colour, and where knots form.
- `tools/sculpt.ts` melts those blobs into one smooth, jointed body. Run `npm run dogs` after changing a breed; it rewrites `src/assets/*.bin`.
- `src/furMaterial.ts` draws the fur as stacked see-through layers.
- `src/coat.ts` holds the brushing rules, with no drawing code.
- `src/quality.ts` removes fur layers, then resolution, when a device is slow.
- `src/dog.ts` moves the dog; `src/stage.ts` is the room, brush and floating fluff; `src/main.ts` handles input and the main loop.
