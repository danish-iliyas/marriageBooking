import Role from '../models/Role.js';

const defaultRoles = [
  { name: 'user', description: 'Regular customer who books halls' },
  { name: 'admin', description: 'Platform administrator with full access' },
  { name: 'owner', description: 'Hall owner who manages their listings' },
];

const seedRoles = async () => {
  for (const role of defaultRoles) {
    await Role.findOneAndUpdate(
      { name: role.name },
      role,
      { upsert: true, new: true }
    );
  }
  console.log('Default roles seeded');
};

export default seedRoles;
