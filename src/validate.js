const CURRENT_YEAR = new Date().getFullYear();

function validateMovie(body, { partial = false } = {}) {
  const errors = [];
  const has = (k) => Object.prototype.hasOwnProperty.call(body, k);

  if (!partial || has('title')) {
    if (!has('title')) errors.push('title is required');
    else if (typeof body.title !== 'string' || body.title.trim().length === 0)
      errors.push('title must be a non-empty string');
  }

  if (!partial || has('genre')) {
    if (!has('genre')) errors.push('genre is required');
    else if (typeof body.genre !== 'string' || body.genre.trim().length === 0)
      errors.push('genre must be a non-empty string');
  }

  if (!partial || has('year')) {
    if (!has('year')) errors.push('year is required');
    else if (
      typeof body.year !== 'number' ||
      !Number.isInteger(body.year) ||
      body.year < 1888 ||
      body.year > CURRENT_YEAR
    )
      errors.push(`year must be an integer between 1888 and ${CURRENT_YEAR}`);
  }

  if (!partial || has('rating')) {
    if (!has('rating')) errors.push('rating is required');
    else if (
      typeof body.rating !== 'number' ||
      Number.isNaN(body.rating) ||
      body.rating < 0 ||
      body.rating > 10
    )
      errors.push('rating must be a number between 0 and 10');
  }

  return errors;
}

function pickMovieFields(body) {
  const result = {};
  if (typeof body.title === 'string') result.title = body.title;
  if (typeof body.genre === 'string') result.genre = body.genre;
  if (typeof body.year === 'number') result.year = body.year;
  if (typeof body.rating === 'number') result.rating = body.rating;
  return result;
}

module.exports = { validateMovie, pickMovieFields };