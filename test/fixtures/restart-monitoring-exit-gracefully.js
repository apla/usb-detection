const usb = require('../../');
const { setImmediate } = require('node:timers/promises');

async function restart() {
	for(let i = 0; i < 50; i++) {
		usb.startMonitoring();
		usb.stopMonitoring();
		usb.startMonitoring();
		await setImmediate();
		usb.stopMonitoring();
	}
}

restart();
