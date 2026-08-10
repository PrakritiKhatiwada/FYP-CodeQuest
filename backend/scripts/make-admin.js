/**
 * Promotes an existing user to the 'admin' role so they can log in and
 * manage lesson questions from /admin on the frontend.
 *
 * Usage (run from the backend/ folder, after the user has registered normally):
 *   node scripts/make-admin.js someone@example.com
 */
const { PrismaClient } = require('@prisma/client');

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error('Usage: node scripts/make-admin.js <email>');
    process.exit(1);
  }

  const prisma = new PrismaClient();
  try {
    const user = await prisma.user.update({
      where: { email: email.toLowerCase() },
      data: { role: 'admin' },
    });
    console.log(`✔ ${user.email} is now an admin. Log out and log back in to refresh their token.`);
  } catch (err) {
    if (err.code === 'P2025') {
      console.error(`No user found with email "${email}". Register that account first, then rerun this script.`);
    } else {
      console.error(err);
    }
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
