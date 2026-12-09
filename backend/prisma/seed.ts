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
      { name: 'Salario', color: '#16A34A', icon: 'briefcase-business' },
      { name: 'Investimento', color: '#16A34A', icon: 'piggy-bank' },
      { name: 'Alimentacao', color: '#2563EB', icon: 'utensils' },
      { name: 'Transporte', color: '#9333EA', icon: 'car-front' },
      { name: 'Mercado', color: '#EA580C', icon: 'shopping-cart' },
      { name: 'Entretenimento', color: '#DB2777', icon: 'ticket' },
      { name: 'Utilidades', color: '#CA8A04', icon: 'house' },
    ].map((category) => prisma.category.create({ data: { ...category, userId: user.id } })),
  )

  const byName = (name: string) => categories.find((category) => category.name === name)!.id

  await prisma.transaction.createMany({
    data: [
      { title: 'Pagamento de Salario', amount: 425000, type: 'INCOME', date: daysAgo(1), categoryId: byName('Salario'), userId: user.id },
      { title: 'Jantar no Restaurante', amount: 8950, type: 'EXPENSE', date: daysAgo(2), categoryId: byName('Alimentacao'), userId: user.id },
      { title: 'Posto de Gasolina', amount: 10000, type: 'EXPENSE', date: daysAgo(3), categoryId: byName('Transporte'), userId: user.id },
      { title: 'Compras no Mercado', amount: 15680, type: 'EXPENSE', date: daysAgo(4), categoryId: byName('Mercado'), userId: user.id },
      { title: 'Retorno de Investimento', amount: 34025, type: 'INCOME', date: daysAgo(6), categoryId: byName('Investimento'), userId: user.id },
      { title: 'Conta de Luz', amount: 18430, type: 'EXPENSE', date: daysAgo(9), categoryId: byName('Utilidades'), userId: user.id },
      { title: 'Assinatura de Streaming', amount: 5590, type: 'EXPENSE', date: daysAgo(12), categoryId: byName('Entretenimento'), userId: user.id },
      { title: 'Aluguel', amount: 180000, type: 'EXPENSE', date: daysAgo(14), categoryId: byName('Utilidades'), userId: user.id },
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
