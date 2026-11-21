
const express = require('express');
const supabase = require('../supabaseClient');
const { sendError } = require('../utils/crud');

const router = express.Router();

// GET /api/complaints - Get all complaints
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('complaint')
      .select('*')
      .order('complaint_date', { ascending: false });

    if (error) return sendError(res, error);

    res.json({ count: data.length, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/complaints/pending - Get all pending complaints
router.get('/pending', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('v_pending_complaints')
      .select('*')
      .order('complaint_date');

    if (error) return sendError(res, error);

    res.json({ count: data.length, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/complaints/:id - Get one complaint
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('complaint')
      .select('*')
      .eq('complaint_id', req.params.id)
      .maybeSingle();

    if (error) return sendError(res, error);

    if (!data) {
      return res.status(404).json({
        error: 'Complaint not found',
      });
    }

    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/complaints - Add a complaint
router.post('/', async (req, res) => {
  try {
    const {
      equipment_id,
      issue_type,
      description,
      priority,
    } = req.body;

    if (!equipment_id || !issue_type || !description) {
      return res.status(400).json({
        error: 'equipment_id, issue_type and description are required.',
      });
    }

    const body = {
      equipment_id,
      user_id: req.user.user_id,
      issue_type,
      description,
    };

    if (priority !== undefined) {
      body.priority = priority;
    }

    const { data, error } = await supabase
      .from('complaint')
      .insert([body])
      .select()
      .single();

    if (error) return sendError(res, error);

    res.status(201).json({
      message: 'Complaint submitted successfully!',
      data,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// PUT/PATCH /api/complaints/:id - Update any complaint
const updateComplaint = async (req, res) => {
  try {
    const body = { ...req.body };
    delete body.complaint_id;

    if (Object.keys(body).length === 0) {
      return res.status(400).json({
        error: 'Send at least one field to update.',
      });
    }

    const { data, error } = await supabase
      .from('complaint')
      .update(body)
      .eq('complaint_id', req.params.id)
      .select()
      .maybeSingle();

    if (error) return sendError(res, error);

    if (!data) {
      return res.status(404).json({
        error: 'Complaint not found',
      });
    }

    res.json({
      message: 'Complaint updated successfully!',
      data,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

router.put('/:id', updateComplaint);
router.patch('/:id', updateComplaint);

// DELETE /api/complaints/:id - Delete any complaint
router.delete('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('complaint')
      .delete()
      .eq('complaint_id', req.params.id)
      .select();

    if (error) return sendError(res, error);

    if (!data || data.length === 0) {
      return res.status(404).json({
        error: 'Complaint not found',
      });
    }

    res.json({
      message: 'Complaint deleted successfully!',
      data: data[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
