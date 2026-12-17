// The existing font engine and Hershey tables attach their exports to window.
self.window = self;
importScripts('opentype.min.js', 'hershey.js', 'joins.js?v=flow2', 'engine.js?v=flow2');
self.onmessage = ({ data: { style, samples, full, weightOnly } }) => {
  const res = TK.build(samples, style, { preview: !full });
  const otf = TK.toOTF(res, style);
  self.postMessage({ res: weightOnly ? null : res, otf }, [otf]);
};
