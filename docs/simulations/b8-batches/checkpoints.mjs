// D2 · One explicitly selected directory per measurement, outside the project.
import fs from 'node:fs'
import {isAbsolute, join, resolve, sep} from 'node:path'
import {randomUUID} from 'node:crypto'
import {isDeepStrictEqual as equal} from 'node:util'
import {checkedPlan, indexOfPart, parts, runPart} from './batches.mjs'
import {decode, encode, identity, verifyPart} from './records.mjs'

const project = fs.realpathSync(resolve(import.meta.dirname, '../../..'))
const manifest = 'measurement.json'
const fileName = ({first, last}) => 'part-' + first + '-' + last + '.json'

function read(file, expected) {
  const stat = fs.lstatSync(file, {throwIfNoEntry: false})
  if (!stat) return null
  if (!stat.isFile()) throw Error('Expected regular file ' + file)
  const text = fs.readFileSync(file, {encoding: 'utf8', flag: fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW})
  return decode(text, expected, file)
}

// A hard link publishes a fully written file without replacing an existing
// name. An interrupted writer may leave an uncommitted .pending-* file.
function publish(directory, file, text) {
  const temp = join(directory, '.pending-' + randomUUID())
  const fd = fs.openSync(temp, 'wx', 0o600)
  try {
    try {
      fs.writeFileSync(fd, text)
      fs.fsyncSync(fd)
    } finally {
      fs.closeSync(fd)
    }
    try {
      fs.linkSync(temp, file)
    } catch (error) {
      if (error.code === 'EEXIST') return false
      throw error
    }
    const dir = fs.openSync(directory, 'r')
    try {
      fs.fsyncSync(dir)
    } finally {
      fs.closeSync(dir)
    }
    return true
  } finally {
    fs.unlinkSync(temp)
  }
}

function prepare(directory, measurement) {
  if (typeof directory !== 'string' || !isAbsolute(directory)) throw Error('Absolute directory required')
  const root = fs.realpathSync(directory)
  if (root === project || root.startsWith(project + sep)) throw Error('Directory inside project')
  const path = join(root, manifest)
  let hasPart = false
  const files = fs.opendirSync(root)
  try {
    for (let entry; (entry = files.readSync()); ) {
      const {name} = entry
      if (name === manifest || /^\.pending-[0-9a-f-]{36}$/.test(name)) continue
      const match = /^part-([1-9]\d*)-([1-9]\d*)\.json$/.exec(name)
      if (!match || !entry.isFile()) throw Error('Unexpected entry ' + name)
      const part = {first: Number(match[1]), last: Number(match[2])}
      indexOfPart(measurement.plan, part)
      hasPart = true
    }
  } finally {
    files.closeSync()
  }
  let header = read(path, measurement)
  if (!header) {
    if (hasPart) throw Error('Missing measurement.json for existing parts')
    if (publish(root, path, encode({measurement}))) return root
    header = read(path, measurement)
  }
  if (!equal(header, {measurement})) throw Error('Invalid measurement.json')
  return root
}

export function openMeasurement({directory, id, plan}) {
  const spec = checkedPlan(plan)
  const measurement = identity(id, spec)
  const root = prepare(directory, measurement)

  function pathFor(part) {
    indexOfPart(spec, part)
    if (!equal(part, {first: part.first, last: part.last})) throw Error('Invalid part descriptor')
    // A long-running process must also detect a removed or changed header.
    if (!equal(read(join(root, manifest), measurement), {measurement})) {
      throw Error('Missing or invalid measurement.json')
    }
    return join(root, fileName(part))
  }

  function load(part) {
    const data = read(pathFor(part), measurement)
    return data === null ? null : verifyPart(data, part)
  }

  function save(part, rows) {
    const path = pathFor(part)
    const text = encode({measurement, part, rows})
    // Validate exactly what a future reader would see, before publication.
    const decoded = verifyPart(decode(text, measurement, path), part)
    if (!equal(decoded, rows)) throw Error('Lossy JSON in ' + path)
    if (publish(root, path, text)) return true
    if (!equal(load(part), rows)) throw Error('Conflicting results in ' + path)
    return false
  }

  function* resume({reverse = false} = {}) {
    for (const part of parts(spec, {reverse})) {
      let rows = load(part)
      let reused = rows !== null
      if (!reused) {
        rows = runPart(spec, part)
        reused = !save(part, rows)
      }
      yield {part, rows, reused}
    }
  }

  return Object.freeze({plan: spec, load, save, resume})
}
