// The existing font engine and Hershey tables attach their exports to window.
self.window = self;
importScripts('opentype.min.js', 'hershey.js', 'engine.js');
self.onmessage = ({ data: style }) => {
  const res = TK.build([], style, { preview: false });
  const otf = TK.toOTF(res, style);
  self.postMessage({ res, otf }, [otf]);
};
