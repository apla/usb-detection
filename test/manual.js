const { once } = require('node:events');
const { after, before, test } = require('node:test');
const assertDevice = require('./lib/assert-device');
const usb = require('../');

before(() => usb.startMonitoring());
after(() => usb.stopMonitoring());

for(const [event, prompt] of [
	['add', 'Connect a USB device'],
	['remove', 'Disconnect the USB device'],
	['change', 'Reconnect the USB device']
]) {
	test(`emits ${event}`, { timeout: 30000 }, async t => {
		console.log(prompt);
		const [device] = await once(usb, event, { signal: t.signal });
		assertDevice(device);
	});
}
