import Analytics from '../models/Analytics.js'

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

export async function recordSearchMetric() {
  await Analytics.findOneAndUpdate(
    { date: todayKey() },
    { $inc: { searches: 1 }, $setOnInsert: { visits: 0, downloads: 0 } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  )
}

export async function recordVisit(request, response, next) {
  try {
    await Analytics.findOneAndUpdate(
      { date: todayKey() },
      { $inc: { visits: 1 }, $setOnInsert: { searches: 0, downloads: 0 } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    )
    return response.status(204).end()
  } catch (error) {
    return next(error)
  }
}

export async function recordDownload(request, response, next) {
  try {
    await Analytics.findOneAndUpdate(
      { date: todayKey() },
      { $inc: { downloads: 1 }, $setOnInsert: { visits: 0, searches: 0 } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    )
    return response.status(204).end()
  } catch (error) {
    return next(error)
  }
}
