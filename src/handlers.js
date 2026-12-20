const crypto = require('crypto');
const storage = require('./storage');
const { validateMovie, pickMovieFields } = require('./validate');
const { sendJson, sendNoContent, parseBody } = require('./utils');

function errorBody(status, message, details) {
  const error = { status, message };
  if (details) error.details = details;
  return { error };
}

async function getInfo(req, res) {
  sendJson(res, 200, {
    data: {
      fullName: 'Ivan Ivanov',
      group: 'IS-21-1',
      variant: 2,
      resource: 'movies',
      endpoints: [
        'GET /',
        'GET /api/movies',
        'GET /api/movies/:id',
        'POST /api/movies',
        'PUT /api/movies/:id',
        'PATCH /api/movies/:id',
        'DELETE /api/movies/:id'
      ]
    }
  });
}

async function listMovies(req, res, url) {
  const records = await storage.readAll();
  const genreFilter = url.searchParams.get('genre');
  let result = records;
  if (genreFilter !== null) {
    const needle = genreFilter.toLowerCase();
    result = records.filter(r => String(r.genre).toLowerCase() === needle);
  }
  sendJson(res, 200, { count: result.length, data: result });
}

async function getMovie(req, res, url, id) {
  const records = await storage.readAll();
  const record = records.find(r => r.id === id);
  if (!record) return sendJson(res, 404, errorBody(404, 'Record not found'));
  sendJson(res, 200, { data: record });
}

async function createMovie(req, res) {
  let body;
  try {
    body = await parseBody(req);
  } catch {
    return sendJson(res, 400, errorBody(400, 'Invalid JSON body'));
  }

  const errors = validateMovie(body, { partial: false });
  if (errors.length) return sendJson(res, 400, errorBody(400, 'Validation failed', errors));

  const now = new Date().toISOString();
  const record = {
    id: crypto.randomUUID(),
    ...pickMovieFields(body),
    createdAt: now,
    updatedAt: now
  };

  const records = await storage.readAll();
  records.push(record);
  await storage.writeAll(records);

  sendJson(res, 201, { data: record }, { Location: `/api/movies/${record.id}` });
}

async function replaceMovie(req, res, url, id) {
  const records = await storage.readAll();
  const index = records.findIndex(r => r.id === id);
  if (index === -1) return sendJson(res, 404, errorBody(404, 'Record not found'));

  let body;
  try {
    body = await parseBody(req);
  } catch {
    return sendJson(res, 400, errorBody(400, 'Invalid JSON body'));
  }

  const errors = validateMovie(body, { partial: false });
  if (errors.length) return sendJson(res, 400, errorBody(400, 'Validation failed', errors));

  const now = new Date().toISOString();
  const updated = {
    id: records[index].id,
    ...pickMovieFields(body),
    createdAt: records[index].createdAt,
    updatedAt: now
  };
  records[index] = updated;
  await storage.writeAll(records);
  sendJson(res, 200, { data: updated });
}

async function patchMovie(req, res, url, id) {
  const records = await storage.readAll();
  const index = records.findIndex(r => r.id === id);
  if (index === -1) return sendJson(res, 404, errorBody(404, 'Record not found'));

  let body;
  try {
    body = await parseBody(req);
  } catch {
    return sendJson(res, 400, errorBody(400, 'Invalid JSON body'));
  }

  const errors = validateMovie(body, { partial: true });
  if (errors.length) return sendJson(res, 400, errorBody(400, 'Validation failed', errors));

  const now = new Date().toISOString();
  const updated = {
    ...records[index],
    ...pickMovieFields(body),
    updatedAt: now
  };
  records[index] = updated;
  await storage.writeAll(records);
  sendJson(res, 200, { data: updated });
}

async function deleteMovie(req, res, url, id) {
  const records = await storage.readAll();
  const index = records.findIndex(r => r.id === id);
  if (index === -1) return sendJson(res, 404, errorBody(404, 'Record not found'));

  records.splice(index, 1);
  await storage.writeAll(records);
  sendNoContent(res);
}

module.exports = {
  getInfo, listMovies, getMovie, createMovie, replaceMovie, patchMovie, deleteMovie
};