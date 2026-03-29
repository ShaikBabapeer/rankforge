const app = require('./app');
const { port } = require('./config/env');

app.listen(port, () => {
  console.log(`RankForge backend running on port ${port}`);
});

