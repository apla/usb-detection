const assert = require('node:assert/strict');

module.exports = function assertDevice(device) {
	for(const key of ['locationId', 'vendorId', 'productId', 'deviceAddress']) {
		assert.equal(typeof device[key], 'number', key);
	}
	for(const key of ['deviceName', 'manufacturer', 'serialNumber', 'locationPath']) {
		assert.equal(typeof device[key], 'string', key);
	}
};
