/**
 * Seed script to create tenants and test users
 * Run: npm run seed
 */
const { connect } = require('../lib/db')
const Tenant = require('../lib/models/Tenant')
const User = require('../lib/models/User')
const bcrypt = require('bcryptjs')

async function seed() {
  await connect()
  console.log('Connected to DB')
  const tenants = [
    { name: 'Acme', slug: 'acme', plan: 'free', noteLimit: 3 },
    { name: 'Globex', slug: 'globex', plan: 'free', noteLimit: 3 }
  ]
  for (const t of tenants) {
    let tenant = await Tenant.findOne({ slug: t.slug })
    if (!tenant) {
      tenant = new Tenant(t)
      await tenant.save()
      console.log('Created tenant', t.slug)
    } else {
      console.log('Tenant exists', t.slug)
    }
    // Create admin and member
    const adminEmail = `admin@${t.slug}.test`
    const userEmail = `user@${t.slug}.test`
    const pw = await bcrypt.hash('password', 10)
    let admin = await User.findOne({ email: adminEmail })
    if (!admin) {
      admin = new User({ email: adminEmail, password: pw, role: 'Admin', tenant: tenant._id })
      await admin.save()
      console.log('Created', adminEmail)
    } else {
      console.log('User exists', adminEmail)
    }
    let member = await User.findOne({ email: userEmail })
    if (!member) {
      member = new User({ email: userEmail, password: pw, role: 'Member', tenant: tenant._id })
      await member.save()
      console.log('Created', userEmail)
    } else {
      console.log('User exists', userEmail)
    }
  }
  console.log('Done seeding')
  process.exit(0)
}

seed().catch(err=>{
  console.error(err)
  process.exit(1)
})
