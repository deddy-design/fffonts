// The existing font engine and Hershey tables attach their exports to window.
self.window = self;
importScripts('opentype.min.js', 'hershey.js', 'joins.js?v=flow7', 'engine.js?v=flow7');
self.onmessage = ({ data: { style, samples, full, weightOnly } }) => {
  const res = TK.build(samples, style, { preview: !full });
  const otf = TK.toOTF(res, style);
  self.postMessage({ res: weightOnly ? null : res, otf }, [otf]);
};
