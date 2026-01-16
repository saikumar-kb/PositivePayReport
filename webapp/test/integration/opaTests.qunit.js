/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["positivepayrpt/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
