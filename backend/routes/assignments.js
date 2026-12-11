
const express = require('express');
const supabase = require('../supabaseClient');
const { sendError } = require('../utils/crud');

const router = express.Router();

// GET /api/assignments
// Get all technician assignments
router.get('/', async (req, res) => {
  try {
    let query = supabase
      .from('technician')
      .select(`
        *,
        labcare_user:user_id (
          user_id,
          name,
          email,
          role
        )
      `)
      .order('assigned_date', { ascending: false });

    if (req.query.status) {
      query = query.eq('status', req.query.status);
    }

    if (req.query.user_id) {
      query = query.eq('user_id', req.query.user_id);
    }

    const { data, error } = await query;

    if (error) return sendError(res, error);

    return res.json({
      count: data.length,
      data
    });
  } catch (err) {
    console.error('Get assignments error:', err);
    return res.status(500).json({ error: err.message });
  }
});


// GET /api/assignments/details
// Get technician assignment details with linked user information
router.get('/details', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('technician')
      .select(`
        tech_id,
        name,
        phone,
        user_id,
        assigned_date,
        status,
        labcare_user:user_id (
          name,
          email,
          role
        )
      `)
      .order('assigned_date', { ascending: false });

    if (error) return sendError(res, error);

    return res.json({
      count: data.length,
      data
    });
  } catch (err) {
    console.error('Get assignment details error:', err);
    return res.status(500).json({ error: err.message });
  }
});


// GET /api/assignments/:id
// Get one technician assignment
router.get('/:id', async (req, res) => {
  try {
    const techId = Number(req.params.id);

    if (!Number.isSafeInteger(techId) || techId <= 0) {
      return res.status(400).json({ error: 'Invalid technician ID.' });
    }

    const { data, error } = await supabase
      .from('technician')
      .select('*')
      .eq('tech_id', techId)
      .maybeSingle();

    if (error) return sendError(res, error);

    if (!data) {
      return res.status(404).json({
        error: 'Technician assignment not found.'
      });
    }

    return res.json({ data });
  } catch (err) {
    console.error('Get technician assignment error:', err);
    return res.status(500).json({ error: err.message });
  }
});


// POST /api/assignments
// Assign a technician using the existing database procedure
router.post('/', async (req, res) => {
  try {
    const {
      name,
      phone,
      user_id,
      assigned_date,
      status
    } = req.body;

    if (!name || user_id === undefined || user_id === null) {
      return res.status(400).json({
        error: 'name and user_id are required.'
      });
    }

    const userId = Number(user_id);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      return res.status(400).json({
        error: 'Invalid user_id.'
      });
    }

    // The authenticated user must be an admin.
    // req.user is populated by your authentication middleware.
    if (req.user && req.user.role && req.user.role !== 'admin') {
      return res.status(403).json({
        error: 'Only an admin can assign technicians.'
      });
    }

    const { data, error } = await supabase.rpc(
      'assign_technician',
      {
        p_name: name,
        p_phone: phone || null,
        p_user_id: userId,
        p_assigned_date: assigned_date || new Date().toISOString().slice(0, 10),
        p_status: status || 'Active'
      }
    );

    if (error) return sendError(res, error);

    return res.status(201).json({
      message: 'Technician assigned successfully!',
      data
    });
  } catch (err) {
    console.error('Assign technician error:', err);
    return res.status(500).json({ error: err.message });
  }
});


// PUT/PATCH /api/assignments/:id
// Update technician assignment details
async function updateAssignment(req, res) {
  try {
    const techId = Number(req.params.id);

    if (!Number.isSafeInteger(techId) || techId <= 0) {
      return res.status(400).json({ error: 'Invalid technician ID.' });
    }

    const body = { ...req.body };

    // Do not change the primary key.
    delete body.tech_id;

    if (Object.keys(body).length === 0) {
      return res.status(400).json({
        error: 'Send at least one field to update.'
      });
    }

    const { data, error } = await supabase
      .from('technician')
      .update(body)
      .eq('tech_id', techId)
      .select()
      .maybeSingle();

    if (error) return sendError(res, error);

    if (!data) {
      return res.status(404).json({
        error: 'Technician assignment not found.'
      });
    }

    return res.json({
      message: 'Technician assignment updated successfully!',
      data
    });
  } catch (err) {
    console.error('Update technician assignment error:', err);
    return res.status(500).json({ error: err.message });
  }
}

router.put('/:id', updateAssignment);
router.patch('/:id', updateAssignment);


// DELETE /api/assignments/:id
// Delete technician assignment
router.delete('/:id', async (req, res) => {
  try {
    const techId = Number(req.params.id);

    if (!Number.isSafeInteger(techId) || techId <= 0) {
      return res.status(400).json({ error: 'Invalid technician ID.' });
    }

    const { data, error } = await supabase
      .from('technician')
      .delete()
      .eq('tech_id', techId)
      .select();

    if (error) return sendError(res, error);

    if (!data || data.length === 0) {
      return res.status(404).json({
        error: 'Technician assignment not found.'
      });
    }

    return res.json({
      message: 'Technician assignment deleted successfully!',
      data: data[0]
    });
  } catch (err) {
    console.error('Delete technician assignment error:', err);
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
