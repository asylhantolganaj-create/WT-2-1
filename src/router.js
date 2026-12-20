const handlers = require('./handlers');
const { sendJson } = require('./utils');

const RESOURCE = 'movies';
const BASE = `/api/${RESOURCE}`;

function methodNotAllowed(res, allowed) {
  sendJson(
    res,
    405,
    { error: { status: 405, message: 'Method not allowed' } },
    { Allow: allowed.join(', ') }
  );
}

async function route(req, res, url) {
  const { pathname } = url;
  const method = req.method;

  if (pathname === '/') {
    if (method !== 'GET') return methodNotAllowed(res, ['GET']);
    return handlers.getInfo(req, res, url);
  }

  if (pathname === BASE) {
    if (method === 'GET') return handlers.listMovies(req, res, url);
    if (method === 'POST') return handlers.createMovie(req, res, url);
    return methodNotAllowed(res, ['GET', 'POST']);
  }

  const prefix = BASE + '/';
  if (pathname.startsWith(prefix)) {
    const id = pathname.slice(prefix.length);
    if (!id || id.includes('/')) {
      return sendJson(res, 404, { error: { status: 404, message: 'Not found' } });
    }

    if (method === 'GET') return handlers.getMovie(req, res, url, id);
    if (method === 'PUT') return handlers.replaceMovie(req, res, url, id);
    if (method === 'PATCH') return handlers.patchMovie(req, res, url, id);
    if (method === 'DELETE') return handlers.deleteMovie(req, res, url, id);
    return methodNotAllowed(res, ['GET', 'PUT', 'PATCH', 'DELETE']);
  }

  sendJson(res, 404, { error: { status: 404, message: 'Not found' } });
}

module.exports = { route };