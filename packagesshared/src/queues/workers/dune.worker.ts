import { PrismaClient } from '@prisma/client';

interface DuneJobData {
    type: string;
    params: any;
    cacheKey: string;
}

interface Job<T> {
    data: T;
}

async function processDuneJob(job: Job<DuneJobData>): Promise<void> {
    const prisma = new PrismaClient();

    const { type, params, cacheKey } = job.data;

    console.log(`[Dune Worker] Processing ${type} job — key: ${cacheKey}`);

    const QUERY_IDS: Record<string, number> = {
        wallet_pnl: Number(process.env.DUNE_WALLET_PNL_QUERY_ID ?? 0),
        cabal_finder: Number(process.env.DUNE_CABAL_QUERY_ID ?? 0),
    };

    const queryId = QUERY_IDS[type];

    if (!queryId) {
        throw new Error(
            `No Dune query ID set for type: ${type}. ` +
            `Add DUNE_${type.toUpperCase()}_QUERY_ID to your .env files.`
        );
    }

    const rows = await runDuneQuery(queryId, params);

    // Map raw Dune column names to our internal shape
    const mapped = rows.map((row: any) => {
        if (type === "wallet_pnl") {
            return {
                wallet_address: row.trader_id,
                total_trades: row.total_trades,
                total_buys: row.total_buys,
                total_sells: row.total_sells,
                total_pnl_usd: row.total_pnl_usd,
                total_sold_usd: row.total_sold_usd,
                total_bought_usd: row.total_bought_usd,
                total_fees_usd: row.total_fees_usd,
                best_trade_usd: row.largest_trade_usd,
                worst_trade_usd: row.smallest_trade_usd,
                avg_trade_usd: row.avg_trade_usd,
                win_rate: row.sell_ratio,
                first_trade_at: row.first_trade_at,
                last_trade_at: row.last_trade_at,
                unique_tokens_bought: row.unique_tokens_bought,
                unique_tokens_sold: row.unique_tokens_sold,
            };
        }
        return row;
    });

    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.duneJobResult.upsert({
        where: { jobType_inputKey: { jobType: type, inputKey: cacheKey } },
        update: { result: mapped, expiresAt, createdAt: new Date() },
        create: {
            jobType: type,
            inputKey: cacheKey,
            result: mapped,
            expiresAt,
        },
    });

    console.log(
        `[Dune Worker] ✅ ${type} job complete — ${mapped.length} rows stored`
    );
}

async function runDuneQuery(queryId: number, params: any): Promise<any[]> {
    // TODO: implement actual Dune API query logic (e.g. use Dune SDK / HTTP call with queryId and params)
    // Placeholder implementation to satisfy the compiler:
    return [];
}