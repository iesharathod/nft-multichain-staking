import { getDB, saveDB } from '../../../helpers/solana_db';

export default function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    const { userAddress, amount, signature } = req.body;

    if (!userAddress || !amount || !signature) {
        return res.status(400).json({ message: 'Missing parameters' });
    }

    const db = getDB();
    const staker = db.stakers[userAddress] || { balance: 0, lastClaimTimestamp: Date.now(), pendingRewards: 0 };

    // Calculate pending rewards before changing balance
    const now = Date.now();
    const elapsedSeconds = (now - staker.lastClaimTimestamp) / 1000;
    // Mock Rate: 100 points per sol per second? Or just using the 0.01 formula from EVM?
    // Let's use 0.00001 SOL per sec per SOL staked
    const REWARD_RATE = 0.00001;

    if (staker.balance > 0) {
        staker.pendingRewards += elapsedSeconds * staker.balance * REWARD_RATE;
    }

    staker.balance += parseFloat(amount);
    staker.lastClaimTimestamp = now;

    // Log the transaction
    if (!staker.transactions) staker.transactions = [];
    staker.transactions.push({
        type: 'STAKE',
        amount: parseFloat(amount),
        signature,
        timestamp: now
    });

    db.stakers[userAddress] = staker;
    saveDB(db);

    res.status(200).json({ success: true, message: 'Staked successfully', balance: staker.balance });
}
