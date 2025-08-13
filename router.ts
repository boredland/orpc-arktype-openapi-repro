import { os } from '@orpc/server'
import { type } from 'arktype'

const PlanetSchema = type({
  id: "number.integer > 0",
  name: "string",
  "description?": "string",
})

export const listPlanet = os
  .route({ method: 'GET', path: '/planets' })
  .input(type({
    limit: "0 < number.integer <= 1000",
    cursor: "number.integer >= 0 = 0",

    // big_int: "bigint"
    // big_int_to_string: type("bigint").pipe((value: bigint) => value.toString()),
    // string_to_date: type("string").pipe((value: string) => new Date(value))
    // date: "string.date",
    ts: "number.epoch"
  }))
  .output(PlanetSchema.array())
  .handler(async ({ input }) => {
    // your list code here
    return [{ id: 1, name: 'name' }]
  })

export const findPlanet = os
  .route({ method: 'GET', path: '/planets/{id}' })
  .input(type({ id: "number.integer" }))
  .output(PlanetSchema)
  .handler(async ({ input }) => {
    // your find code here
    return { id: 1, name: 'name' }
  })

export const createPlanet = os
  .route({ method: 'POST', path: '/planets' })
  .input(PlanetSchema.omit("id"))
  .output(PlanetSchema)
  .handler(async ({ input, context }) => {
    // your create code here
    return { id: 1, name: 'name' }
  })

export const router = {
  planet: {
    list: listPlanet,
    find: findPlanet,
    create: createPlanet
  }
}
