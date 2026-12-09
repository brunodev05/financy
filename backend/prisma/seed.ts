import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const DEMO_EMAIL = 'demo@financy.com'
const DEMO_PASSWORD = '123456'

/** Datas relativas a hoje, para o dashboard sempre ter dados do mes corrente. */
function daysAgo(days: number) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date
}

async function main() {
  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {},
    create: {
      name: 'Usuario Demo',
      email: DEMO_EMAIL,
      password: await bcrypt.hash(DEMO_PASSWORD, 10),
    },
  })

  // recria os dados de exemplo a cada execucao para o seed ser idempotente
  await prisma.transaction.deleteMany({ where: { userId: user.id } })
  await prisma.category.deleteMany({ where: { userId: user.id } })

  const categories = await Promise.all(
    [
      { name: 'Salario', color: '#22C55E' },
      { name: 'Alimentacao', color: '#F97316' },
      { name: 'Moradia', color: '#8B5CF6' },
      { name: 'Transporte', color: '#3B82F6' },
      { name: 'Lazer', color: '#EC4899' },
    ].map((category) => prisma.category.create({ data: { ...category, userId: user.id } })),
  )

  const byName = (name: string) => categories.find((category) => category.name === name)!.id

  await prisma.transaction.createMany({
    data: [
      { title: 'Salario de novembro', amount: 750000, type: 'INCOME', date: daysAgo(20), categoryId: byName('Salario'), userId: user.id },
      { title: 'Freelance landing page', amount: 120000, type: 'INCOME', date: daysAgo(12), categoryId: byName('Salario'), userId: user.id },
      { title: 'Aluguel', amount: 210000, type: 'EXPENSE', date: daysAgo(18), categoryId: byName('Moradia'), userId: user.id },
      { title: 'Mercado do mes', amount: 86500, type: 'EXPENSE', date: daysAgo(15), categoryId: byName('Alimentacao'), userId: user.id },
      { title: 'Combustivel', amount: 32000, type: 'EXPENSE', date: daysAgo(9), categoryId: byName('Transporte'), userId: user.id },
      { title: 'Cinema', amount: 9000, type: 'EXPENSE', date: daysAgo(5), categoryId: byName('Lazer'), userId: user.id },
      { title: 'Almoco com a equipe', amount: 12750, type: 'EXPENSE', date: daysAgo(2), categoryId: byName('Alimentacao'), userId: user.id },
    ],
  })

  console.log(`Seed concluido. Login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
