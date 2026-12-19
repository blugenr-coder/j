// integration check: the lab scene.js with the v2 hook in cam(), rendering the old story's own SUB lists (run with CAMV2=1)
const T = require('./tests.js').filter(t => t.name === 'ots');
T.push({ name: 'integ_shot0', n: 48, raw: 0.3, body: function () {} });
T.push({ name: 'integ_shot5', n: 36, raw: 15.0, body: function () {} });
module.exports = T;
