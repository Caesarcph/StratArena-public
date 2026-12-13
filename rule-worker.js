"use strict";
importScripts("/rule-math.js?v=20261213rules1");
self.onmessage = ({data}) => {
  try { self.postMessage({result:self.QARules.run(data.rows,data.config)}); }
  catch (error) { self.postMessage({error:error.message}); }
};
