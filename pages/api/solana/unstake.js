import { getDB, saveDB } from '../../../helpers/solana_db';

export default function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    const { userAddress, amount } = req.body;

    if (!userAddress || !amount) {
        return res.status(400).json({ message: 'Missing parameters' });
    }

    const db = getDB();
    const staker = db.stakers[userAddress];

    if (!staker || staker.balance < amount) {
        return res.status(400).json({ message: 'Insufficient balance' });
    }

    const now = Date.now();
    const elapsedSeconds = (now - staker.lastClaimTimestamp) / 1000;
    const REWARD_RATE = 0.00001;

    if (staker.balance > 0) {
        staker.pendingRewards += elapsedSeconds * staker.balance * REWARD_RATE;
    }

    staker.balance -= parseFloat(amount);
    staker.lastClaimTimestamp = now;

    if (!staker.transactions) staker.transactions = [];
    staker.transactions.push({
        type: 'UNSTAKE',
        amount: parseFloat(amount),
        timestamp: now
    });

    db.stakers[userAddress] = staker;
    saveDB(db);

    res.status(200).json({ success: true, message: 'Unstaked successfully', balance: staker.balance });
}
