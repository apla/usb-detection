const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { after, before, describe, it } = require('node:test');
const assertDevice = require('./lib/assert-device');
const usb = require('../');

describe('find', { timeout: 10000 }, () => {
	before(() => usb.startMonitoring());
	after(() => usb.stopMonitoring());

	it('passes the same devices to the callback and promise', async t => {
		const callback = t.mock.fn();
		const devices = await usb.find(callback);
		assert.equal(callback.mock.callCount(), 1);
		assert.deepEqual(callback.mock.calls[0].arguments, [undefined, devices]);
	});

	it('returns a promise for an array of devices', async () => {
		const result = usb.find();
		assert.ok(result instanceof Promise);
		const devices = await result;
		assert.ok(Array.isArray(devices));
		devices.forEach(assertDevice);
	});

	for(const keys of [['vendorId'], ['vendorId', 'productId']]) {
		it(`filters by ${keys.join(' and ')}`, async () => {
			const devices = await usb.find();
			// Exercise the filter even on runners without attached devices.
			const sample = devices.find(device => keys.every(key => device[key] > 0)) ||
				{ vendorId: 0xffff, productId: 0xffff };
			const expected = devices.filter(device => keys.every(key => device[key] === sample[key]));
			const matches = await usb.find(...keys.map(key => sample[key]));
			assert.equal(matches.length, expected.length);
			for(const device of matches) {
				assertDevice(device);
				for(const key of keys) {
					assert.equal(device[key], sample[key]);
				}
			}
		});
	}
});

describe('process exits cleanly', () => {
	function runFixture(name) {
		const script = path.join(__dirname, 'fixtures', `${name}-exit-gracefully.js`);
		execFileSync(process.execPath, [script], { timeout: 10000, killSignal: 'SIGKILL' });
	}

	it('after loading the package', () => runFixture('requiring'));
	it('after stopping monitoring', () => runFixture('start-stop-monitoring'));
	it('after rapid macOS monitoring restarts', { skip: process.platform !== 'darwin' },
		() => runFixture('restart-monitoring'));
	it('after a delayed stop', () => runFixture('start-delayed-stop-monitoring'));
	// Windows process.kill terminates the child without delivering SIGINT.
	it('on SIGINT while monitoring', { skip: process.platform === 'win32' },
		() => runFixture('sigint-after-start-monitoring'));
});
