var usbDetect = require('../../');

usbDetect.startMonitoring();

setTimeout(() => process.kill(process.pid, 'SIGINT'), 100);
