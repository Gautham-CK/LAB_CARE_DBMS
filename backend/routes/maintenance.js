
const express = require('express');
const supabase = require('../supabaseClient');
const { makeCrudRouter, sendError } = require('../utils/crud');

const router = express.Router();

// GET /api/maintenance/details
// Get maintenance logs with equipment and user details
router.get('/details', async (req, res) => {
  try {
    let query = supabase
      .from('maintenance_log')
      .select(`
        *,
        equipment (
          equipment_id,
          equipment_name,
          asset_tag,
          lab_id
        ),
        labcare_user (
          user_id,
          name,
          email
        )
      `);

    if (req.query.equipment_id) {
      query = query.eq('equipment_id', req.query.equipment_id);
    }

    if (req.query.status) {
      query = query.eq('status', req.query.status);
    }

    const { data, error } = await query.order(
      'log_date',
      { ascending: false }
    );

    if (error) return sendError(res, error);

    res.json({
      count: data.length,
      data
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Standard CRUD for maintenance_log
router.use('/', makeCrudRouter({
  table: 'maintenance_log',
  pk: ['equipment_id', 'log_id'],
  label: 'Maintenance log',
  required: ['equipment_id', 'log_id', 'user_id', 'action']
}));

module.exports = router;
