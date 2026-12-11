
const express = require('express');
const supabase = require('../supabaseClient');
const { makeCrudRouter, sendError } = require('../utils/crud');

const router = express.Router();

// GET /api/equipment/details
// Get equipment with laboratory and category details.
router.get('/details', async (req, res) => {
  try {
    let query = supabase
      .from('equipment')
      .select(`
        *,
        lab (
          lab_id,
          lab_name,
          building,
          floor
        ),
        category (
          category_id,
          category_name
        )
      `);

    if (req.query.lab_id) {
      query = query.eq('lab_id', req.query.lab_id);
    }

    if (req.query.category_id) {
      query = query.eq('category_id', req.query.category_id);
    }

    if (req.query.status) {
      query = query.eq('status', req.query.status);
    }

    const { data, error } = await query.order('equipment_id');

    if (error) return sendError(res, error);

    res.json({
      count: data.length,
      data
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/equipment/:id/status
// Update equipment status directly.
router.patch('/:id/status', async (req, res) => {
  try {
    const equipmentId = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isSafeInteger(equipmentId) || equipmentId <= 0) {
      return res.status(400).json({
        error: 'Invalid equipment ID'
      });
    }

    if (!status || typeof status !== 'string') {
      return res.status(400).json({
        error: 'Valid status is required'
      });
    }

    const { data, error } = await supabase
      .from('equipment')
      .update({ status })
      .eq('equipment_id', equipmentId)
      .select()
      .maybeSingle();

    if (error) return sendError(res, error);

    if (!data) {
      return res.status(404).json({
        error: 'Equipment not found'
      });
    }

    res.json({
      message: 'Equipment status updated successfully',
      data
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Standard CRUD
router.use('/', makeCrudRouter({
  table: 'equipment',
  pk: 'equipment_id',
  label: 'Equipment',
  required: ['asset_tag', 'equipment_name']
}));

module.exports = router;
