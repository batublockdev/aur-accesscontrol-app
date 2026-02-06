import { Networks, TransactionBuilder } from "stellar-sdk";

export async function parseXDR() {
  try {
    const res = await fetch("http://192.168.1.4:3000/transactions");
    const rows = await res.json();
    console.log("Loaded solicitudes:", rows);

    const tx = TransactionBuilder.fromXDR(
      rows[0].xdr,
      Networks.TESTNET
    );
    console.log("Parsed XDR:", tx);

    return {
      fee: tx.fee,
      operations: tx.operations.map((op, index) => {
        return {
          index,
          type: op.type,
          ...(op.destination && { destination: op.destination }),
          ...(op.amount && { amount: op.amount }),
          ...(op.asset && {
            asset:
              op.asset.code
                ? `${op.asset.code}:${op.asset.issuer}`
                : "XLM",
          }),
          ...(op.limit && { limit: op.limit }),
        };
      }),
    };

  } catch (e) {
    console.error("Invalid XDR", e);
    return null;
  }
}
