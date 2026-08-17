const bcrypt = require('bcryptjs');
const Profile = require('../model/profile');

async function seedProfiles() {
    const defaults = [
        { _id: 'sebastian', name: 'Sebastián', pin: process.env.SEED_SEBASTIAN_PIN || '1234' },
        { _id: 'manuela', name: 'Manuela', pin: process.env.SEED_MANUELA_PIN || '5678' },
    ];

    for (const d of defaults) {
        const exists = await Profile.findById(d._id);
        if (!exists) {
            const pinHash = await bcrypt.hash(d.pin, 10);
            await Profile.create({ _id: d._id, name: d.name, pinHash });
            console.log(`Perfil sembrado: ${d._id} (PIN por defecto: ${d.pin})`);
        }
    }
}

module.exports = seedProfiles;
