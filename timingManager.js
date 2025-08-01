const fs = require('fs');
const path = require('path');

const { app } = require('electron');
const timingsPath = path.join(app.getPath('userData'), 'timings.json');

function loadTimings() {
    try {
        const data = fs.readFileSync(timingsPath, 'utf8');
        return JSON.parse(data).data || {};
    } catch (err) {
        return {};
    }
}
function writeTimings(timings) {
    const dir = path.dirname(timingsPath);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(timingsPath, JSON.stringify(timings, null, 2), 'utf8');
}



module.exports = { loadTimings, writeTimings };