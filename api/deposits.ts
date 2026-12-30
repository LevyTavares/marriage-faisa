import { neon } from '@neondatabase/serverless'
import type { VercelRequest, VercelResponse } from '@vercel/node'

const authorNames = ['Isaías', 'Fabíola']
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function getSql() {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl || databaseUrl === 'COLE_AQUI_SUA_CONNECTION_STRING_DO_NEON') {
    throw new Error('DATABASE_URL não está configurada.')
  }
  return neon(databaseUrl)
}

function sendError(response: VercelResponse, error: unknown) {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String(error.code)
      : ''
  if (code === '23505') {
    return response.status(409).json({ error: 'Esta cartela já foi preenchida.' })
  }

  console.error('Erro na API de depósitos:', error)
  return response.status(500).json({ error: 'Não foi possível processar os depósitos.' })
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  try {
    const sql = getSql()

    if (request.method === 'GET') {
      const deposits = await sql`
        SELECT id, author, amount::float AS amount, note, tile_id, created_at
        FROM deposits
        ORDER BY created_at DESC
      `
      return response.status(200).json(deposits)
    }

    if (request.method === 'POST') {
      const { author, amount, note, tile_id: tileId } = request.body ?? {}
      const parsedAmount = Number(amount)
      if (
        !authorNames.includes(author) ||
        !Number.isFinite(parsedAmount) ||
        parsedAmount <= 0 ||
        (note !== undefined && note !== null && typeof note !== 'string') ||
        (tileId !== undefined && tileId !== null && typeof tileId !== 'string')
      ) {
        return response.status(400).json({ error: 'Dados do depósito inválidos.' })
      }

      const [deposit] = await sql`
        INSERT INTO deposits (author, amount, note, tile_id)
        VALUES (${author}, ${parsedAmount}, ${note?.trim() || null}, ${tileId || null})
        RETURNING id, author, amount::float AS amount, note, tile_id, created_at
      `
      return response.status(201).json(deposit)
    }

    if (request.method === 'DELETE') {
      const id = request.query.id
      if (typeof id !== 'string' || !uuidPattern.test(id)) {
        return response.status(400).json({ error: 'Informe um id válido.' })
      }
      const deleted = await sql`DELETE FROM deposits WHERE id = ${id} RETURNING id`
      if (deleted.length === 0) {
        return response.status(404).json({ error: 'Depósito não encontrado.' })
      }
      return response.status(204).end()
    }

    response.setHeader('Allow', 'GET, POST, DELETE')
    return response.status(405).json({ error: 'Método não permitido.' })
  } catch (error) {
    return sendError(response, error)
  }
}
