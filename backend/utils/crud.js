
const express = require('express');
const supabase = require('../supabaseClient');

const RESERVED = ['order', 'asc', 'limit'];

// Convert PostgreSQL errors into readable responses.
function sendError(res, error) {
  const code = error.code;
  let status = 400;
  let hint = null;

  if (code === '23505') {
    status = 409;
    hint = 'Duplicate value: a UNIQUE column already has this value.';
  } else if (code === '23503') {
    status = 409;
    hint = 'Foreign key problem: the referenced record does not exist, or other records depend on this one.';
  } else if (code === '23514') {
    status = 400;
    hint = 'CHECK constraint failed: value is not allowed.';
  } else if (code === '23502') {
    status = 400;
    hint = 'A required NOT NULL value is missing.';
  } else if (code === '22P02') {
    status = 400;
    hint = 'A value has the wrong format.';
  } else if (code === 'P0001') {
    status = 400;
    hint = 'Blocked by a database trigger or function rule.';
  }

  return res.status(status).json({
    error: error.message,
    hint,
    code
  });
}

// Normalize primary key configuration.
function normalizePK(pk) {
  if (!pk) throw new Error('Primary key must be provided.');

  return Array.isArray(pk) ? pk : [pk];
}

// Apply all primary-key filters.
function applyPK(query, keys, values) {
  let result = query;

  keys.forEach((key, index) => {
    result = result.eq(key, values[index]);
  });

  return result;
}

// Generic CRUD router.
// Supports both single and composite primary keys.
function makeCrudRouter({
  table,
  pk,
  label,
  alias,
  required = []
}) {
  const router = express.Router();
  const keys = normalizePK(pk);

  // LIST ALL RECORDS
  router.get('/', async (req, res) => {
    try {
      let query = supabase.from(table).select('*');

      for (const [key, value] of Object.entries(req.query)) {
        if (RESERVED.includes(key)) continue;
        query = query.eq(key, value);
      }

      query = query.order(req.query.order || keys[0], {
        ascending: req.query.asc !== 'false'
      });

      if (req.query.limit !== undefined) {
        const limit = Number(req.query.limit);

        if (!Number.isInteger(limit) || limit < 1) {
          return res.status(400).json({
            error: 'Limit must be a positive integer.'
          });
        }

        query = query.limit(limit);
      }

      const { data, error } = await query;

      if (error) return sendError(res, error);

      return res.json({
        count: data.length,
        data
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  });

  // READ ONE RECORD
  // Single PK: /:id
  // Composite PK: /:id/:secondId
  router.get(keys.length === 1 ? '/:id' : keys.map((_, i) => `/:id${i + 1}`).join(''), async (req, res) => {
    try {
      const values = keys.map((_, i) =>
        keys.length === 1 ? req.params.id : req.params[`id${i + 1}`]
      );

      if (values.some(value => !value)) {
        return res.status(400).json({
          error: 'All primary key values are required.'
        });
      }

      let query = supabase.from(table).select('*');
      query = applyPK(query, keys, values);

      const { data, error } = await query.maybeSingle();

      if (error) return sendError(res, error);

      if (!data) {
        return res.status(404).json({
          error: `${label} not found.`
        });
      }

      return res.json({ data });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  });

  // CREATE RECORD
  router.post('/', async (req, res) => {
    try {
      const body = { ...req.body };

      // Do not remove primary keys for composite-key tables.
      // They are supplied by the client when required.
      const missing = required.filter(field =>
        body[field] === undefined ||
        body[field] === null ||
        body[field] === ''
      );

      if (missing.length) {
        return res.status(400).json({
          error: `Missing required field(s): ${missing.join(', ')}`
        });
      }

      const { data, error } = await supabase
        .from(table)
        .insert(body)
        .select()
        .single();

      if (error) return sendError(res, error);

      const payload = {
        message: `${label} created successfully!`,
        data
      };

      if (alias) payload[alias] = data;

      return res.status(201).json(payload);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  });

  // UPDATE RECORD
  const update = async (req, res) => {
    try {
      const values = keys.map((_, i) =>
        keys.length === 1 ? req.params.id : req.params[`id${i + 1}`]
      );

      if (values.some(value => !value)) {
        return res.status(400).json({
          error: 'All primary key values are required.'
        });
      }

      const body = { ...req.body };

      // Prevent changing primary-key columns through generic updates.
      keys.forEach(key => delete body[key]);

      if (Object.keys(body).length === 0) {
        return res.status(400).json({
          error: 'Nothing to update.'
        });
      }

      let query = supabase.from(table).update(body);
      query = applyPK(query, keys, values);

      const { data, error } = await query.select().maybeSingle();

      if (error) return sendError(res, error);

      if (!data) {
        return res.status(404).json({
          error: `${label} not found.`
        });
      }

      return res.json({
        message: `${label} updated successfully!`,
        data
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  };

  const routePath = keys.length === 1
    ? '/:id'
    : keys.map((_, i) => `/:id${i + 1}`).join('');

  router.put(routePath, update);
  router.patch(routePath, update);

  // DELETE RECORD
  router.delete(routePath, async (req, res) => {
    try {
      const values = keys.map((_, i) =>
        keys.length === 1 ? req.params.id : req.params[`id${i + 1}`]
      );

      if (values.some(value => !value)) {
        return res.status(400).json({
          error: 'All primary key values are required.'
        });
      }

      let query = supabase.from(table).delete();
      query = applyPK(query, keys, values);

      const { data, error } = await query.select();

      if (error) return sendError(res, error);

      if (!data || data.length === 0) {
        return res.status(404).json({
          error: `${label} not found.`
        });
      }

      return res.json({
        message: `${label} deleted successfully!`,
        data: data[0]
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  });

  return router;
}

module.exports = {
  makeCrudRouter,
  sendError
};
