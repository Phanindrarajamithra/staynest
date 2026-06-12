const app = require('./app');
const connectDB = require('./config/db');
const { port } = require('./config/env');

connectDB().then(() => {
  app.listen(port, () => {
    console.log(`StayNest API running on port ${port}`);
  });
});
