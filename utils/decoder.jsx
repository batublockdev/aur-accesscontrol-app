import * as StellarSdk from "@stellar/stellar-sdk";
export function parseXdrToSolicitudes(xdr, network, id, status, date_created, tx_hash) {
  const formatAmount = (amount) => {
    return parseFloat(amount).toString();
  };
  console.log("Parsing XDR:", { xdr, network, id, status, date_created });
  const tx = StellarSdk.TransactionBuilder.fromXDR(
    xdr,
    network
  );
  return tx.operations.map((op, index) => {
    switch (op.type) {
      case "pathPaymentStrictSend":
        return {
          id,
          status,
          date_created,
          tx_hash,
          xdr: xdr,
          type: "PATH_PAYMENT_STRICT_SEND",
          title: "Swap / Pago con conversión",
          dapp: "Stellar",
          sourceAccount: tx.source,
          destination: op.destination,
          amount: formatAmount(op.sendAmount),
          signatures: tx.signatures,

          assetCode: op.sendAsset.isNative()
            ? "XLM"
            : op.sendAsset.code,

          assetIssuer: op.sendAsset.isNative()
            ? null
            : op.sendAsset.issuer,

          // 🔥 extra fields (same style, just extended)
          destAsset: op.destAsset.isNative()
            ? "XLM"
            : op.destAsset.code,

          destIssuer: op.destAsset.isNative()
            ? null
            : op.destAsset.issuer,

          destMin: formatAmount(op.destMin),

          path: op.path.map(p =>
            p.isNative() ? "XLM" : p.code
          ),
        };


      case "payment":
        return {
          id,
          status,
          date_created,
          tx_hash,

          xdr: xdr,
          type: "PAYMENT",
          title: "Pago",
          dapp: "Stellar",
          sourceAccount: tx.source,
          destination: op.destination,
          amount: formatAmount(op.amount),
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
          tx_hash,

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
          tx_hash,

          signatures: tx.signatures,

          type: "CREATE_ACCOUNT",
          title: "Crear cuenta",
          dapp: "Stellar",
          sourceAccount: tx.source,
          destination: op.destination,
          amount: formatAmount(op.startingBalance),
        };

      case "setOptions":
        return {
          id,
          status,
          date_created,
          xdr,
          tx_hash,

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
          tx_hash,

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