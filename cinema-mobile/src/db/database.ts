// src/db/database.ts
// expo-sqlite v15 (Expo SDK 54) — usa a API assíncrona SQLiteDatabase
import * as SQLite from 'expo-sqlite';
import { pedidosService } from '../services/pedidos.service';
import { Pedido } from '../types/api.types';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('cinema.db');
  }
  return db;
}

// ─── Criação do schema ────────────────────────────────────────────────────────

export async function initDb(): Promise<void> {
  const database = await getDb();

  await database.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS pedidos (
      id         INTEGER PRIMARY KEY,
      qtdMeia    INTEGER NOT NULL DEFAULT 0,
      valorTotal REAL    NOT NULL DEFAULT 0,
      dataHora   TEXT    NOT NULL,
      usuarioId  INTEGER NOT NULL,
      raw        TEXT    NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ingressos_local (
      id         INTEGER PRIMARY KEY,
      pedidoId   INTEGER NOT NULL,
      tipo       TEXT    NOT NULL,
      valorPago  REAL    NOT NULL,
      poltrona   INTEGER,
      sessaoId   INTEGER NOT NULL,
      raw        TEXT    NOT NULL
    );
  `);
}

// ─── Upsert de pedido + seus ingressos ───────────────────────────────────────

export async function upsertPedido(pedido: Pedido): Promise<void> {
  const database = await getDb();

  await database.runAsync(
    `INSERT OR REPLACE INTO pedidos (id, qtdMeia, valorTotal, dataHora, usuarioId, raw)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      pedido.id,
      pedido.qtdMeia,
      pedido.valorTotal,
      pedido.dataHora,
      pedido.usuarioId,
      JSON.stringify(pedido),
    ]
  );

  for (const pi of pedido.ingressos) {
    if (!pi.ingresso) continue;
    const ing = pi.ingresso;
    await database.runAsync(
      `INSERT OR REPLACE INTO ingressos_local (id, pedidoId, tipo, valorPago, poltrona, sessaoId, raw)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        ing.id,
        pedido.id,
        ing.tipo,
        ing.valorPago,
        ing.poltrona ?? null,
        ing.sessaoId,
        JSON.stringify(ing),
      ]
    );
  }
}

// ─── Leitura local ────────────────────────────────────────────────────────────

export async function getAllPedidosLocal(): Promise<Pedido[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ raw: string }>('SELECT raw FROM pedidos ORDER BY id DESC');
  return rows.map((r) => JSON.parse(r.raw) as Pedido);
}

export async function getPedidoLocal(id: number): Promise<Pedido | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ raw: string }>('SELECT raw FROM pedidos WHERE id = ?', [id]);
  return row ? (JSON.parse(row.raw) as Pedido) : null;
}

// ─── Sync com a API ───────────────────────────────────────────────────────────

export async function syncPedidos(): Promise<{ synced: number; error?: string }> {
  try {
    const pedidos = await pedidosService.findAll();
    for (const p of pedidos) {
      await upsertPedido(p);
    }
    return { synced: pedidos.length };
  } catch (err: any) {
    return { synced: 0, error: err?.message ?? 'Erro ao sincronizar.' };
  }
}

// ─── Diagnóstico ─────────────────────────────────────────────────────────────

export async function countLocalRecords(): Promise<{ pedidos: number; ingressos: number }> {
  const database = await getDb();
  const p = await database.getFirstAsync<{ total: number }>('SELECT COUNT(*) as total FROM pedidos');
  const i = await database.getFirstAsync<{ total: number }>('SELECT COUNT(*) as total FROM ingressos_local');
  return { pedidos: p?.total ?? 0, ingressos: i?.total ?? 0 };
}

// ─── Limpa dados da sessão (ao fazer logout) ──────────────────────────────────

export async function clearLocalData(): Promise<void> {
  const database = await getDb();
  await database.execAsync('DELETE FROM pedidos; DELETE FROM ingressos_local;');
}
