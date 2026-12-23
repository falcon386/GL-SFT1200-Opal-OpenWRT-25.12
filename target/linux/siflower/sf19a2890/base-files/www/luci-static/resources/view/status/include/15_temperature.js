'use strict';
'require baseclass';
'require fs';

function parseTemp(raw) {
	if (!raw)
		return null;
	var m = String(raw).match(/-?\d+/);
	return m ? m[0] + ' \u00B0C' : null;
}

return baseclass.extend({
	title: _('Temperature'),

	load: function() {
		return Promise.all([
			L.resolveDefault(fs.trimmed('/sys/kernel/debug/aetnensis/temperature'), null),
			L.resolveDefault(fs.trimmed('/sys/kernel/debug/aetnensis/temperature_surface'), null)
		]);
	},

	render: function(data) {
		var rfTemp = parseTemp(data[0]);
		var surfaceTemp = parseTemp(data[1]);
		if (!rfTemp && !surfaceTemp)
			return null;

		var fields = [];
		if (rfTemp)
			fields.push(_('Wi-Fi RF Sensor'), rfTemp);
		if (surfaceTemp)
			fields.push(_('Surface Estimate'), surfaceTemp);

		var table = E('table', { 'class': 'table' });
		for (var i = 0; i < fields.length; i += 2) {
			table.appendChild(E('tr', { 'class': 'tr' }, [
				E('td', { 'class': 'td left', 'width': '33%' }, [ fields[i] ]),
				E('td', { 'class': 'td left' }, [ fields[i + 1] ])
			]));
		}
		return table;
	}
});
