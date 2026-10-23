const app = require('../src/app');

function createTestServer() {
  let server;
  let baseUrl;

  const start = () => {
    return new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve({ server, baseUrl });
      });
    });
  };

  const stop = async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    try {
      const { sequelize } = require('../src/config/database');
      await sequelize.close();
    } catch (e) {
      // ignore
    }
  };

  return {
    start,
    stop,
    getBaseUrl: () => baseUrl,
  };
}

module.exports = { createTestServer };
