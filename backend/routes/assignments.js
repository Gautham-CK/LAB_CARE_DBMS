
const express = require('express');
const supabase = require('../supabaseClient');
const { sendError } = require('../utils/crud');

const router = express.Router();

// GET /api/assignments/details - View all assignment details
router.get('/details', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('v_technician_assignments')
      .select('*')
      .order('assignment_id');

    if (error) return sendError(res, error);

    res.json({ count: data.length, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/assignments - Create assignment
router.post('/', async (req, res) => {
  try {
    const { complaint_id, technician_id } = req.body;

    if (!complaint_id || !technician_id) {
      return res.status(400).json({
        error: 'complaint_id and technician_id are required.',
      });
    }

    const complaintId = Number(complaint_id);
    const technicianId = Number(technician_id);

    if (
      !Number.isSafeInteger(complaintId) ||
      complaintId <= 0 ||
      !Number.isSafeInteger(technicianId) ||
      technicianId <= 0
    ) {
      return res.status(400).json({
        error: 'Invalid complaint_id or technician_id.',
      });
    }

    // Use the existing database function to create the assignment.
    const { data, error } = await supabase.rpc(
      'fn_assign_complaint',
      {
        p_complaint_id: complaintId,
        p_technician_id: technicianId,
        p_assigned_by: req.user.user_id,
      }
    );

    if (error) return sendError(res, error);

    res.status(201).json({
      message: 'Assignment created successfully!',
      data,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/assignments/:id/complete
// Any authenticated user can complete an assignment.
router.post('/:id/complete', async (req, res) => {
  try {
    const assignmentId = Number(req.params.id);

    if (!Number.isSafeInteger(assignmentId) || assignmentId <= 0) {
      return res.status(400).json({
        error: 'Invalid assignment ID.',
      });
    }

    const { data, error } = await supabase.rpc(
      'fn_complete_assignment',
      {
        p_assignment_id: assignmentId,
      }
    );

    if (error) return sendError(res, error);

    res.json({
      message: 'Assignment completed successfully!',
      data,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/assignments - View all assignments
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('assignment')
      .select('*')
      .order('assignment_id');

    if (error) return sendError(res, error);

    res.json({ count: data.length, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/assignments/:id - View one assignment
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('assignment')
      .select('*')
      .eq('assignment_id', req.params.id)
      .maybeSingle();

    if (error) return sendError(res, error);

    if (!data) {
      return res.status(404).json({
        error: 'Assignment not found.',
      });
    }

    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// PUT/PATCH /api/assignments/:id - Update assignment
async function updateAssignment(req, res) {
  try {
    const body = { ...req.body };
    delete body.assignment_id;

    if (Object.keys(body).length === 0) {
      return res.status(400).json({
        error: 'Send at least one field to update.',
      });
    }

    const { data, error } = await supabase
      .from('assignment')
      .update(body)
      .eq('assignment_id', req.params.id)
      .select()
      .maybeSingle();

    if (error) return sendError(res, error);

    if (!data) {
      return res.status(404).json({
        error: 'Assignment not found.',
      });
    }

    res.json({
      message: 'Assignment updated successfully!',
      data,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

router.put('/:id', updateAssignment);
router.patch('/:id', updateAssignment);

// DELETE /api/assignments/:id - Delete assignment
router.delete('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('assignment')
      .delete()
      .eq('assignment_id', req.params.id)
      .select();

    if (error) return sendError(res, error);

    if (!data || data.length === 0) {
      return res.status(404).json({
        error: 'Assignment not found.',
      });
    }

    res.json({
      message: 'Assignment deleted successfully!',
      data: data[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
