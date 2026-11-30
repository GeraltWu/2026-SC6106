const voteAbi = [
    {"inputs":[{"internalType":"bool","name":"yes","type":"bool"}],"name":"vote","outputs":[],"stateMutability":"nonpayable","type":"function"},
    {"inputs":[],"name":"yesVotes","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},
    {"inputs":[],"name":"noVotes","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},
    {"inputs":[{"internalType":"address","name":"","type":"address"}],"name":"hasVoted","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"view","type":"function"}
];

const contractAddress = "0x7d66BD53eaDc5634cf8809E12aA2026f51c38e61";
const status = document.getElementById("vote-status");
const yesButton = document.getElementById("yes-button");
const noButton = document.getElementById("no-button");
let web3;
let contract;
let account;

function showError(error) {
    status.textContent = error.message || String(error);
}

function disableVoting() {
    yesButton.disabled = true;
    noButton.disabled = true;
}

async function connect() {
    if (!window.ethereum || typeof Web3 === "undefined") {
        throw new Error("An Ethereum wallet and Web3 are required.");
    }
    const chainId = await window.ethereum.request({method: "eth_chainId"});
    if (chainId !== "0xaa36a7") {
        throw new Error("Switch your wallet to Sepolia.");
    }
    web3 = new Web3(window.ethereum);
    const address = contractAddress.toLowerCase();
    if (await web3.eth.getCode(address) === "0x") {
        throw new Error("No contract found at this address on Sepolia.");
    }
    const accounts = await window.ethereum.request({method: "eth_requestAccounts"});
    account = accounts[0];
    contract = new web3.eth.Contract(voteAbi, address);
    document.getElementById("account").textContent = `Wallet: ${account}`;
    status.textContent = "Wallet connected.";
    await refreshResults();
}

async function refreshResults() {
    if (!contract || !account) {
        throw new Error("Connect your wallet first.");
    }
    const [yes, no, voted] = await Promise.all([
        contract.methods.yesVotes().call(),
        contract.methods.noVotes().call(),
        contract.methods.hasVoted(account).call()
    ]);
    document.getElementById("results").textContent = `Yes: ${yes} | No: ${no}`;
    yesButton.disabled = voted;
    noButton.disabled = voted;
    if (voted) status.textContent = "This wallet has already voted.";
}

async function castVote(yes) {
    try {
        disableVoting();
        status.textContent = "Confirm the transaction in your wallet...";
        await contract.methods.vote(yes).send({from: account});
        await refreshResults();
        status.textContent = "Vote recorded.";
    } catch (error) {
        showError(error);
        try { await refreshResults(); } catch (_) { disableVoting(); }
    }
}

document.getElementById("connect-button").addEventListener("click", async () => {
    disableVoting();
    contract = null;
    account = null;
    try { await connect(); } catch (error) { showError(error); }
});
document.getElementById("results-button").addEventListener("click", async () => {
    try { await refreshResults(); } catch (error) { showError(error); }
});
yesButton.addEventListener("click", () => castVote(true));
noButton.addEventListener("click", () => castVote(false));
if (window.ethereum) {
    window.ethereum.on("accountsChanged", () => {
        disableVoting();
        contract = null;
        account = null;
        document.getElementById("account").textContent = "Wallet: not connected";
        status.textContent = "Wallet changed. Connect again.";
    });
    window.ethereum.on("chainChanged", () => window.location.reload());
}
