
const express = require('express');
const supabase = require('../supabaseClient');
const { makeCrudRouter, sendError } = require('../utils/crud');

const router = express.Router();

// GET /api/equipment/details
// View equipment with laboratory and category names.
router.get('/details', async (req, res) => {
  try {
    let q = supabase
      .from('v_equipment_details')
      .select('*');

    for (const [key, value] of Object.entries(req.query)) {
      q = q.eq(key, value);
    }

    const { data, error } = await q.order('equipment_id');

    if (error) return sendError(res, error);

    res.json({
      count: data.length,
      data,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/equipment/:id/status
// Any authenticated user can update equipment status.
router.patch('/:id/status', async (req, res) => {
  try {
    const equipmentId = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isSafeInteger(equipmentId) || equipmentId <= 0) {
      return res.status(400).json({
        error: 'Invalid equipment ID.',
      });
    }

    if (!status) {
      return res.status(400).json({
        error: 'status is required',
      });
    }

    const { data, error } = await supabase.rpc(
      'fn_update_equipment_status',
      {
        p_equipment_id: equipmentId,
        p_status: status,
      }
    );

    if (error) return sendError(res, error);

    res.json({
      message: 'Equipment status updated successfully!',
      data,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Standard CRUD for all authenticated users.
router.use(
  '/',
  makeCrudRouter({
    table: 'equipment',
    pk: 'equipment_id',
    label: 'Equipment',
    required: [
      'lab_id',
      'category_id',
      'asset_tag',
      'equipment_name',
    ],
  })
);

module.exports = router;
