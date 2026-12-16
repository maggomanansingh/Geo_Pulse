const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { requireReceiverDevice } = require('../middleware/deviceAuth');
const { createReceiver, listReceivers, updateReceiver, deleteReceiver, updateReceiverLocationByDevice } = require('../controllers/receiverController');
const asyncHandler = require('../utils/asyncHandler');
const router = express.Router();

// Hardware endpoint: the receiver authenticates with its own device credentials.
router.post('/device/location', requireReceiverDevice, asyncHandler(updateReceiverLocationByDevice));

// Browser/user endpoints: authenticated with the Express session.
router.use(requireAuth);
router.post('/', asyncHandler(createReceiver));
router.get('/', asyncHandler(listReceivers));
router.patch('/:id', asyncHandler(updateReceiver));
router.delete('/:id', asyncHandler(deleteReceiver));
module.exports = router;
