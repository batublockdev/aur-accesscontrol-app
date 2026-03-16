import * as StellarSdk from "@stellar/stellar-sdk";
export function parseXdrToSolicitudes(xdr, network, id, status, date_created) {
  console.log("Parsing XDR:", { xdr, network, id, status, date_created });
  const tx = StellarSdk.TransactionBuilder.fromXDR(
    xdr,
    network
  );
  return tx.operations.map((op, index) => {
    switch (op.type) {
      case "payment":
        return {
          id,
          status,
          date_created,
          xdr: xdr,
          type: "PAYMENT",
          title: "Pago",
          dapp: "Stellar",
          sourceAccount: tx.source,
          destination: op.destination,
          amount: op.amount,
          signatures: tx.signatures,
          assetCode:
            op.asset.isNative()
              ? "XLM"
              : op.asset.code,
          assetIssuer:
            op.asset.isNative()
              ? null
              : op.asset.issuer,
        };
      case "changeTrust":
        return {
          id,
          status,
          date_created,
          xdr: xdr,
          type: "CHANGE_TRUST",
          title: "Trustline",
          dapp: "Stellar",
          sourceAccount: tx.source,
          signatures: tx.signatures,

          assetCode: op.line.code,
          assetIssuer: op.line.issuer,
          limit: op.limit,
        };
      case "createAccount":
        return {
          id,
          status,
          date_created,
          xdr,
          signatures: tx.signatures,

          type: "CREATE_ACCOUNT",
          title: "Crear cuenta",
          dapp: "Stellar",
          sourceAccount: tx.source,
          destination: op.destination,
          amount: op.startingBalance,
        };

      case "setOptions":
        return {
          id,
          status,
          date_created,
          xdr,
          signatures: tx.signatures,

          type: "SET_OPTIONS",
          title: "Permisos de cuenta",
          dapp: "Stellar",
          sourceAccount: op.source || tx.source,
          masterWeight: op.masterWeight,
          lowThreshold: op.lowThreshold,
          medThreshold: op.medThreshold,
          highThreshold: op.highThreshold,
          signer: op.signer?.ed25519PublicKey || null,
        };
      case "invokeHostFunction":
        return {
          id,
          status,
          signatures: tx.signatures,

          date_created,
          xdr: xdr,
          type: "INVOKE_CONTRACT",
          title: "Contrato",
          dapp: "Soroban",
          sourceAccount: tx.source,
        };
      default:
        return {
          id,
          status,
          date_created,
          xdr: xdr,
          type: "UNKNOWN",
          title: "Operación",
          dapp: "Stellar",
        };
    }
  });
}