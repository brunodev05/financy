import { categoryFieldResolvers, categoryMutations, categoryQueries } from './category.js'
import { dateTimeScalar } from './scalars.js'
import {
  transactionFieldResolvers,
  transactionMutations,
  transactionQueries,
} from './transaction.js'
import { userMutations, userQueries } from './user.js'

export const resolvers = {
  DateTime: dateTimeScalar,

  Query: {
    ...userQueries,
    ...categoryQueries,
    ...transactionQueries,
  },

  Mutation: {
    ...userMutations,
    ...categoryMutations,
    ...transactionMutations,
  },

  Category: categoryFieldResolvers,
  Transaction: transactionFieldResolvers,
}
