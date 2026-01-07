import { getDB, saveDB } from '../../../helpers/solana_db';

export default function handler(req, res) {
    const { userAddress } = req.query; // For GET
    const bodyAddress = req.body.userAddress; // For POST
    const address = userAddress || bodyAddress;

    if (!address) {
        return res.status(400).json({ message: 'Missing userAddress' });
    }

    const db = getDB();
    const staker = db.stakers[address] || { balance: 0, lastClaimTimestamp: Date.now(), pendingRewards: 0 };

    // Calculate current pending
    const now = Date.now();
    const elapsedSeconds = (now - staker.lastClaimTimestamp) / 1000;
    const REWARD_RATE = 0.00001;
    let currentPending = staker.pendingRewards;

    if (staker.balance > 0) {
        currentPending += elapsedSeconds * staker.balance * REWARD_RATE;
    }

    if (req.method === 'GET') {
        return res.status(200).json({
            balance: staker.balance,
            pendingRewards: currentPending
        });
    }

    if (req.method === 'POST') {
        // Claim
        staker.pendingRewards = 0;
        staker.lastClaimTimestamp = now;

        if (!staker.transactions) staker.transactions = [];
        staker.transactions.push({
            type: 'CLAIM',
            amount: currentPending,
            timestamp: now
        });

        db.stakers[address] = staker;
        saveDB(db);

        // In a real app, we would send SOL here.
        return res.status(200).json({
            success: true,
            message: 'Rewards claimed',
            claimedAmount: currentPending
        });
    }
}
