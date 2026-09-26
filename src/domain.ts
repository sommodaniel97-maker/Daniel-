export type EconomicEvent = {
  id: string
  kind: 'MORTALITY' | 'SALE' | 'EXIT' | 'EXPENSE' | 'FEED' | 'SANITARY'
  date: string
  quantity?: number
  amount?: number
  unitPrice?: number
  feedKg?: number
  costAtEvent?: number
  category?: string
}

export type EconomicLot = {
  breed: string
  startDate: string
  entryAge: number
  paid: number
  bonus: number
  unitPrice: number
  events: EconomicEvent[]
}

export type DailyFeedReference = { age: number; grams: number; averageWeightGrams?: number }

// Feed figures are the user's validated operational J1-J45 reference from the
// shared AGRONOVA discussion. Average weights remain transcribed from the
// separately supplied Hubbard sheet and are only shown where that sheet has data.
export const HUBBARD_FEED_REFERENCE: DailyFeedReference[] = [
  { age: 1, grams: 13, averageWeightGrams: 63 }, { age: 2, grams: 17, averageWeightGrams: 80 },
  { age: 3, grams: 20, averageWeightGrams: 100 }, { age: 4, grams: 23, averageWeightGrams: 124 },
  { age: 5, grams: 27, averageWeightGrams: 150 }, { age: 6, grams: 31, averageWeightGrams: 179 },
  { age: 7, grams: 35, averageWeightGrams: 211 }, { age: 8, grams: 39, averageWeightGrams: 245 },
  { age: 9, grams: 43, averageWeightGrams: 282 }, { age: 10, grams: 48, averageWeightGrams: 324 },
  { age: 11, grams: 53, averageWeightGrams: 370 }, { age: 12, grams: 58, averageWeightGrams: 419 },
  { age: 13, grams: 63, averageWeightGrams: 471 }, { age: 14, grams: 69, averageWeightGrams: 527 },
  { age: 15, grams: 74, averageWeightGrams: 587 }, { age: 16, grams: 80, averageWeightGrams: 649 },
  { age: 17, grams: 86, averageWeightGrams: 715 }, { age: 18, grams: 92, averageWeightGrams: 784 },
  { age: 19, grams: 98, averageWeightGrams: 856 }, { age: 20, grams: 104, averageWeightGrams: 931 },
  { age: 21, grams: 110, averageWeightGrams: 1008 }, { age: 22, grams: 116, averageWeightGrams: 1087 },
  { age: 23, grams: 122, averageWeightGrams: 1168 }, { age: 24, grams: 128, averageWeightGrams: 1252 },
  { age: 25, grams: 134, averageWeightGrams: 1337 }, { age: 26, grams: 140, averageWeightGrams: 1425 },
  { age: 27, grams: 145, averageWeightGrams: 1513 }, { age: 28, grams: 151, averageWeightGrams: 1604 },
  { age: 29, grams: 157, averageWeightGrams: 1695 }, { age: 30, grams: 162, averageWeightGrams: 1788 },
  { age: 31, grams: 167, averageWeightGrams: 1883 }, { age: 32, grams: 172, averageWeightGrams: 1973 },
  { age: 33, grams: 177, averageWeightGrams: 2074 }, { age: 34, grams: 182, averageWeightGrams: 2171 },
  { age: 35, grams: 186, averageWeightGrams: 2269 }, { age: 36, grams: 191, averageWeightGrams: 2366 },
  { age: 37, grams: 196, averageWeightGrams: 2463 }, { age: 38, grams: 201, averageWeightGrams: 2561 },
  { age: 39, grams: 206, averageWeightGrams: 2658 }, { age: 40, grams: 211, averageWeightGrams: 2755 },
  { age: 41, grams: 216, averageWeightGrams: 2852 }, { age: 42, grams: 221, averageWeightGrams: 2948 },
  { age: 43, grams: 226 }, { age: 44, grams: 231 }, { age: 45, grams: 236 },
]

const dayMs = 86_400_000
const dayNumber = (date: string) => Math.floor(Date.parse(`${date}T00:00:00Z`) / dayMs)
export const lotAgeOn = (lot: Pick<EconomicLot, 'startDate' | 'entryAge'>, date: string) =>
  lot.entryAge + Math.max(0, dayNumber(date) - dayNumber(lot.startDate))
export const referenceForBreed = (breed: string) =>
  breed.toLowerCase().includes('hubbard') ? HUBBARD_FEED_REFERENCE : undefined

export function calculateEconomics(lot: EconomicLot, today: string) {
  const reference = referenceForBreed(lot.breed)
  const liveAtStart = lot.paid + lot.bonus
  const initialInvestment = lot.paid * lot.unitPrice
  const entryUnitCost = lot.paid > 0 ? lot.unitPrice : 0
  let paidLive = lot.paid
  let bonusLive = lot.bonus
  let paidUnitCost = entryUnitCost
  let bonusUnitCost = 0
  let live = liveAtStart
  let cumulativeFeedGramsPerBird = 0
  let cumulativeFeedKgLot = 0
  let consumedFeedCost = 0
  let cumulativeFeedCostPerBird = 0
  let otherCostPerBird = 0
  let unpricedFeedKg = 0
  let nonFeedExpenses = 0
  let unallocatedExpense = 0
  let accruedProductionCost = initialInvestment
  let losses = 0
  let soldCost = 0
  let revenue = 0
  let weightedFeedKg = 0
  let weightedFeedSpend = 0
  const allFeedPurchases = lot.events.filter((event) => event.kind === 'FEED' && (event.feedKg || 0) > 0 && event.amount !== undefined)
  const knownFeedKg = allFeedPurchases.reduce((sum, event) => sum + (event.feedKg || 0), 0)
  const knownFeedSpend = allFeedPurchases.reduce((sum, event) => sum + (event.amount || 0), 0)
  const knownFeedUnitPrice = knownFeedKg > 0 ? knownFeedSpend / knownFeedKg : undefined
  let referenceMissing = false

  const eventsByDate = new Map<string, EconomicEvent[]>()
  for (const event of lot.events) {
    const rows = eventsByDate.get(event.date) || []
    rows.push(event)
    eventsByDate.set(event.date, rows)
  }

  const currentAge = lotAgeOn(lot, today)
  const totalDays = Math.max(0, dayNumber(today) - dayNumber(lot.startDate))
  for (let offset = 0; offset <= totalDays; offset++) {
    const date = new Date((dayNumber(lot.startDate) + offset) * dayMs).toISOString().slice(0, 10)
    const age = lot.entryAge + offset
    const dayEvents = eventsByDate.get(date) || []

    for (const event of dayEvents) {
      if (event.kind === 'FEED' && event.feedKg && event.amount !== undefined) {
        weightedFeedKg += event.feedKg
        weightedFeedSpend += event.amount
      }
    }

    const feedReference = reference?.find((row) => row.age === age)
    if (live > 0 && age >= 1) {
      if (!feedReference) {
        referenceMissing = true
      } else {
        cumulativeFeedGramsPerBird += feedReference.grams
        const dailyKg = (feedReference.grams / 1000) * live
        cumulativeFeedKgLot += dailyKg
        // If the first feed purchase was entered after chicks arrived, use the
        // known weighted price to estimate the earlier normative consumption.
        // Once a dated purchase exists, its dated average remains the price for
        // the following days. Frozen sale/death snapshots are not rewritten.
        const feedUnitPrice = weightedFeedKg > 0 ? weightedFeedSpend / weightedFeedKg : knownFeedUnitPrice
        if (feedUnitPrice !== undefined) {
          const dailyCostPerBird = (feedReference.grams / 1000) * feedUnitPrice
          cumulativeFeedCostPerBird += dailyCostPerBird
          const dailyLotFeedCost = dailyCostPerBird * live
          consumedFeedCost += dailyLotFeedCost
          accruedProductionCost += dailyLotFeedCost
          paidUnitCost += dailyCostPerBird
          bonusUnitCost += dailyCostPerBird
        } else {
          unpricedFeedKg += dailyKg
        }
      }
    }

    for (const event of dayEvents) {
      if (event.kind === 'EXPENSE' && event.amount) {
        nonFeedExpenses += event.amount
        accruedProductionCost += event.amount
        if (live > 0) {
          const expensePerBird = event.amount / live
          otherCostPerBird += expensePerBird
          paidUnitCost += expensePerBird
          bonusUnitCost += expensePerBird
        }
        else unallocatedExpense += event.amount
      }
    }

    for (const event of dayEvents) {
      const quantity = event.quantity || 0
      if (event.kind === 'SALE' && quantity > 0) {
        let remaining = quantity
        const fromBonus = Math.min(bonusLive, remaining)
        const fromPaid = Math.min(paidLive, remaining - fromBonus)
        soldCost += event.costAtEvent ?? fromBonus * bonusUnitCost + fromPaid * paidUnitCost
        revenue += quantity * (event.unitPrice || 0)
        live -= quantity
        bonusLive -= fromBonus
        paidLive -= fromPaid
      } else if ((event.kind === 'MORTALITY' || event.kind === 'EXIT') && quantity > 0) {
        let remaining = quantity
        const fromBonus = Math.min(bonusLive, remaining)
        const fromPaid = Math.min(paidLive, remaining - fromBonus)
        losses += event.costAtEvent ?? fromBonus * bonusUnitCost + fromPaid * paidUnitCost
        live -= quantity
        bonusLive -= fromBonus
        paidLive -= fromPaid
      }
    }
  }

  const referenceComplete = Boolean(reference) && !referenceMissing
  const feedCostComplete = referenceComplete && unpricedFeedKg < 0.000001
  const costComplete = feedCostComplete
  const currentTotalCost = paidLive * paidUnitCost + bonusLive * bonusUnitCost
  const unitCost = live > 0 ? currentTotalCost / live : 0
  // Every accrued cost belongs either to current survivors or to a frozen
  // sale/death/exit snapshot. Never redistribute historical losses.
  const productionCostsToDate = accruedProductionCost
  const amountToRecover = Math.max(0, productionCostsToDate - revenue)
  // This remains a useful known-cost threshold even while some feed cost is
  // unpriced; the UI marks that result as a lower bound until complete.
  const recoveryPrice = live > 0 ? amountToRecover / live : undefined
  const dailyReference = reference?.find((row) => row.age === currentAge)

  return {
    currentAge,
    dailyFeedGrams: dailyReference?.grams,
    averageWeightGrams: dailyReference?.averageWeightGrams,
    cumulativeFeedGramsPerBird,
    cumulativeFeedKgLot,
    live,
    paidLive,
    bonusLive,
    paidUnitCost,
    bonusUnitCost,
    entryUnitCost,
    currentUnitCost: live > 0 ? unitCost : undefined,
    cumulativeFeedCostPerBird,
    consumedFeedCost,
    otherCostPerBird,
    currentTotalCost,
    historicalLosses: losses,
    soldCost,
    revenue,
    initialInvestment,
    realCashExpenses: initialInvestment + lot.events.filter((event) => event.kind === 'EXPENSE' || event.kind === 'FEED').reduce((sum, event) => sum + (event.amount || 0), 0),
    productionCostsToDate,
    amountToRecover,
    recoveryPrice,
    costComplete,
    referenceAvailable: Boolean(reference),
    referenceComplete,
    feedCostComplete,
    unpricedFeedKg,
    dailyReference,
    referenceSource: reference ? 'Référence opérationnelle J1–J45 validée dans la discussion AGRONOVA ; poids moyens depuis la fiche fournie IMG-20260830-WA0024' : undefined,
  }
}
