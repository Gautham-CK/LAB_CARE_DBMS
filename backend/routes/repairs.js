
const express = require('express');
const supabase = require('../supabaseClient');
const { makeCrudRouter, sendError } = require('../utils/crud');

const router = express.Router();

// GET /api/repairs/history
// View all repair history.
router.get('/history', async (req, res) => {
  try {
    let q = supabase
      .from('v_repair_history')
      .select('*');

    for (const [key, value] of Object.entries(req.query)) {
      q = q.eq(key, value);
    }

    const { data, error } = await q.order('repair_date', {
      ascending: false,
    });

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

// POST /api/repairs/:id/complete
// Complete a repair.
router.post('/:id/complete', async (req, res) => {
  try {
    const repairId = Number(req.params.id);

    if (!Number.isSafeInteger(repairId) || repairId <= 0) {
      return res.status(400).json({
        error: 'Invalid repair ID.',
      });
    }

    const {
      repair_description,
      repair_cost,
    } = req.body || {};

    const { data, error } = await supabase.rpc(
      'fn_complete_repair',
      {
        p_repair_id: repairId,
        p_description: repair_description ?? null,
        p_cost: repair_cost ?? null,
      }
    );

    if (error) return sendError(res, error);

    res.json({
      message: 'Repair completed successfully!',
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
    table: 'repair',
    pk: 'repair_id',
    label: 'Repair',
    required: ['complaint_id', 'technician_id'],
  })
);

module.exports = router;
