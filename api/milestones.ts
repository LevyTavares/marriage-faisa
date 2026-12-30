import { neon } from '@neondatabase/serverless'
import type { VercelRequest, VercelResponse } from '@vercel/node'

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function getSql() {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl || databaseUrl === 'COLE_AQUI_SUA_CONNECTION_STRING_DO_NEON') {
    throw new Error('DATABASE_URL não está configurada.')
  }
  return neon(databaseUrl)
}

function sendError(response: VercelResponse, error: unknown) {
  console.error('Erro na API de marcos:', error)
  return response.status(500).json({ error: 'Não foi possível processar os marcos.' })
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  try {
    const sql = getSql()

    if (request.method === 'GET') {
      const milestones = await sql`
        SELECT id, title, target_amount::float AS target_amount, completed, created_at
        FROM milestones
        ORDER BY target_amount ASC, created_at ASC
      `
      return response.status(200).json(milestones)
    }

    if (request.method === 'POST') {
      const { title, target_amount: targetAmount = 0 } = request.body ?? {}
      const parsedTarget = Number(targetAmount)
      if (
        typeof title !== 'string' ||
        title.trim().length === 0 ||
        !Number.isFinite(parsedTarget) ||
        parsedTarget < 0
      ) {
        return response.status(400).json({ error: 'Dados do marco inválidos.' })
      }
      const [milestone] = await sql`
        INSERT INTO milestones (title, target_amount)
        VALUES (${title.trim()}, ${parsedTarget})
        RETURNING id, title, target_amount::float AS target_amount, completed, created_at
      `
      return response.status(201).json(milestone)
    }

    if (request.method === 'PATCH') {
      const { id, completed } = request.body ?? {}
      if (typeof id !== 'string' || !uuidPattern.test(id) || typeof completed !== 'boolean') {
        return response.status(400).json({ error: 'Informe id e completed válidos.' })
      }
      const [milestone] = await sql`
        UPDATE milestones
        SET completed = ${completed}
        WHERE id = ${id}
        RETURNING id, title, target_amount::float AS target_amount, completed, created_at
      `
      if (!milestone) {
        return response.status(404).json({ error: 'Marco não encontrado.' })
      }
      return response.status(200).json(milestone)
    }

    if (request.method === 'DELETE') {
      const id = request.query.id
      if (typeof id !== 'string' || !uuidPattern.test(id)) {
        return response.status(400).json({ error: 'Informe um id válido.' })
      }
      const deleted = await sql`DELETE FROM milestones WHERE id = ${id} RETURNING id`
      if (deleted.length === 0) {
        return response.status(404).json({ error: 'Marco não encontrado.' })
      }
      return response.status(204).end()
    }

    response.setHeader('Allow', 'GET, POST, PATCH, DELETE')
    return response.status(405).json({ error: 'Método não permitido.' })
  } catch (error) {
    return sendError(response, error)
  }
}
