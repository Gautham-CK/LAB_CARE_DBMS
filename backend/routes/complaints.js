
const express = require('express');
const supabase = require('../supabaseClient');
const { sendError } = require('../utils/crud');

const router = express.Router();

// GET /api/complaints
// Get all complaints
router.get('/', async (req, res) => {
  try {
    let query = supabase
      .from('complaint')
      .select('*')
      .order('complaint_date', { ascending: false });

    // Optional filters
    if (req.query.status) {
      query = query.eq('status', req.query.status);
    }

    if (req.query.priority) {
      query = query.eq('priority', req.query.priority);
    }

    if (req.query.equipment_id) {
      query = query.eq('equipment_id', req.query.equipment_id);
    }

    if (req.query.tech_id) {
      query = query.eq('tech_id', req.query.tech_id);
    }

    const { data, error } = await query;

    if (error) return sendError(res, error);

    return res.json({
      count: data.length,
      data
    });
  } catch (err) {
    console.error('Get complaints error:', err);
    return res.status(500).json({ error: err.message });
  }
});


// GET /api/complaints/pending
// Get pending complaints directly from complaint table
router.get('/pending', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('complaint')
      .select('*')
      .eq('status', 'Pending')
      .order('complaint_date', { ascending: true });

    if (error) return sendError(res, error);

    return res.json({
      count: data.length,
      data
    });
  } catch (err) {
    console.error('Get pending complaints error:', err);
    return res.status(500).json({ error: err.message });
  }
});


// GET /api/complaints/:equipmentId/:complaintId
// Get one complaint using composite primary key
router.get('/:equipmentId/:complaintId', async (req, res) => {
  try {
    const { equipmentId, complaintId } = req.params;

    const { data, error } = await supabase
      .from('complaint')
      .select('*')
      .eq('equipment_id', equipmentId)
      .eq('complaint_id', complaintId)
      .maybeSingle();

    if (error) return sendError(res, error);

    if (!data) {
      return res.status(404).json({
        error: 'Complaint not found'
      });
    }

    return res.json({ data });
  } catch (err) {
    console.error('Get complaint error:', err);
    return res.status(500).json({ error: err.message });
  }
});


// POST /api/complaints
// Submit a new complaint
router.post('/', async (req, res) => {
  try {
    const {
      equipment_id,
      complaint_id,
      issue_type,
      description,
      priority,
      complaint_date
    } = req.body;

    if (
      equipment_id === undefined ||
      complaint_id === undefined ||
      !description
    ) {
      return res.status(400).json({
        error: 'equipment_id, complaint_id and description are required.'
      });
    }

    const body = {
      equipment_id,
      complaint_id,
      description
    };

    if (issue_type !== undefined) body.issue_type = issue_type;
    if (priority !== undefined) body.priority = priority;
    if (complaint_date !== undefined) body.complaint_date = complaint_date;

    const { data, error } = await supabase
      .from('complaint')
      .insert(body)
      .select()
      .single();

    if (error) return sendError(res, error);

    return res.status(201).json({
      message: 'Complaint submitted successfully!',
      data
    });
  } catch (err) {
    console.error('Create complaint error:', err);
    return res.status(500).json({ error: err.message });
  }
});


// PUT/PATCH /api/complaints/:equipmentId/:complaintId
// Update a complaint
const updateComplaint = async (req, res) => {
  try {
    const { equipmentId, complaintId } = req.params;

    const body = { ...req.body };

    // Do not allow changing primary-key columns here.
    delete body.equipment_id;
    delete body.complaint_id;

    if (Object.keys(body).length === 0) {
      return res.status(400).json({
        error: 'Send at least one non-primary-key field to update.'
      });
    }

    const { data, error } = await supabase
      .from('complaint')
      .update(body)
      .eq('equipment_id', equipmentId)
      .eq('complaint_id', complaintId)
      .select()
      .maybeSingle();

    if (error) return sendError(res, error);

    if (!data) {
      return res.status(404).json({
        error: 'Complaint not found'
      });
    }

    return res.json({
      message: 'Complaint updated successfully!',
      data
    });
  } catch (err) {
    console.error('Update complaint error:', err);
    return res.status(500).json({ error: err.message });
  }
};

router.put('/:equipmentId/:complaintId', updateComplaint);
router.patch('/:equipmentId/:complaintId', updateComplaint);


// DELETE /api/complaints/:equipmentId/:complaintId
// Delete a complaint
router.delete('/:equipmentId/:complaintId', async (req, res) => {
  try {
    const { equipmentId, complaintId } = req.params;

    const { data, error } = await supabase
      .from('complaint')
      .delete()
      .eq('equipment_id', equipmentId)
      .eq('complaint_id', complaintId)
      .select();

    if (error) return sendError(res, error);

    if (!data || data.length === 0) {
      return res.status(404).json({
        error: 'Complaint not found'
      });
    }

    return res.json({
      message: 'Complaint deleted successfully!',
      data: data[0]
    });
  } catch (err) {
    console.error('Delete complaint error:', err);
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
