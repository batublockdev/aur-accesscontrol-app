const {
    Keypair,
    Contract,
    rpc: StellarRpc,
    TransactionBuilder,
    Networks,
    BASE_FEE,
    nativeToScVal,
    Asset,
    scValToNative,
    scVal,
    xdr,
    toXDR,
    StrKey,
    Address,
    SorobanRpc,
    Operation,

} = require("@stellar/stellar-sdk");
import { Buffer } from 'buffer';
global.Buffer = Buffer;
const StellarSdk = require("stellar-sdk");


// Configure the SDK to use the `stellar-rpc` instance of your choosing.
const server = new StellarRpc.Server(
    "https://rpc.lightsail.network/",
);
const serverhorizon = new StellarSdk.Horizon.Server(
    "https://horizon-testnet.stellar.org",
);
const PASSING_FEE = 1500000;
const bettingContractAddress = "CA3UB5N7S6XXXHEZGZ6GJU5OVIIX5OQ7TAQ7X65BWY4YK3MWLVZF4ZL3";
const bettingContract = new Contract(bettingContractAddress);


async function SignTransation(tx, sourceKeypair) {

    tx.sign(sourceKeypair);
    return tx;
}
async function simulateTransaction(tx) {
    const simResponse = await server.simulateTransaction(tx);

    if (simResponse.error) {
        throw new Error(`Simulation failed: ${simResponse.error}`);
    }
    console.log(`Simulation successful: ${JSON.stringify(simResponse)}`);
    return simResponse;
}
async function prepareTransaction(tx, sourceKeypair) {
    let preparedTransaction = await server.prepareTransaction(tx);
    // Sign the transaction with the source account's keypair.
    preparedTransaction.sign(sourceKeypair);
    return preparedTransaction;
}
async function sendTransaction(preparedTransaction) {
    try {
        let sendResponse = await server.sendTransaction(preparedTransaction);
        console.log(`Sent transaction: ${JSON.stringify(sendResponse)}`);

        if (sendResponse.status === "PENDING") {
            let getResponse = await server.getTransaction(sendResponse.hash);
            // Poll `getTransaction` until the status is not "NOT_FOUND"


            const MAX_WAIT_MS = 30_000; // 30 seconds
            const POLL_INTERVAL_MS = 1_000;

            const startTime = Date.now();

            while (true) {
                getResponse = await server.getTransaction(sendResponse.hash);

                if (getResponse.status === "SUCCESS") {
                    console.log("✅ Transaction confirmed");
                    break;
                }

                if (getResponse.status === "FAILED") {
                    throw new Error("❌ Transaction failed");
                }

                if (Date.now() - startTime > MAX_WAIT_MS) {
                    throw new Error("⏱️ Transaction confirmation timeout");
                }

                console.log("Waiting for transaction confirmation...");
                await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
            }

            //console.log(`getTransaction response: ${JSON.stringify(getResponse)}`);

            if (getResponse.status === "SUCCESS") {
                // Make sure the transaction's resultMetaXDR is not empty
                if (!getResponse.resultMetaXdr) {
                    throw "Empty resultMetaXDR in getTransaction response";
                }
                // Find the return value from the contract and return it
                let transactionMeta = getResponse.resultMetaXdr;
                let returnValue = getResponse.returnValue;
                console.log("✅ Transaction result:", JSON.stringify(returnValue, null, 2));
                console.log("Transation :", transactionMeta);


                //console.log("🟦 Diagnostic Events:", diagEvents);
                //console.log("🟩 Contract Events:", contractEvents);
                return returnValue;

            } else {
                throw `Transaction failed: ${getResponse.resultXdr}`;
            }
        } else {
            throw sendResponse.errorResultXdr;
        }
    } catch (err) {
        // Catch and report any errors we've thrown
        console.log("Sending transaction failed");
        console.log(JSON.stringify(err));
    }
}


async function funtionExecution(txunsigned, sourceKeypair) {

    const tx = await SignTransation(txunsigned, sourceKeypair);
    const simResponse = await simulateTransaction(tx);

    const preparedTransaction = await prepareTransaction(tx, sourceKeypair);
    const result = await sendTransaction(preparedTransaction);

    console.log('result:', result);
    return result;
}

async function TransactionHorizon(tx, keypairUser) {


    tx.sign(keypairUser);

    try {
        const result = await serverhorizon.submitTransaction(tx);
        console.log("✅ Transaction submitted successfully");
        console.log(result);
        return result;
    } catch (err) {
        console.error("❌ Transaction failed:", err.response?.data || err);
        throw err;
    }
}

//setGame();

module.exports = {
    place_bet,
    asses_result,
    claim,
    summit_result,
    setGame,
    request_result_summiter,
    set_GameStruct,
    funtionExecution,
    buildTransation,
    simulateTransaction,
    prepareTransaction,
    sendTransaction,
    set_private_bet,
    execute_distribution,
    claim_refund,
    setResult_supremCourt,
    AssestResult_supremCourt,
    TransactionHorizon,
};

