export type Solicitud =
    | {
        id: string;
        type: "CHANGE_TRUST";
        title: string;
        dapp: string;
        sourceAccount?: string;
        assetCode: string;
        assetIssuer: string;
        limit?: string;
    }
    | {
        id: string;
        type: "PAYMENT";
        title: string;
        dapp: string;
        sourceAccount?: string;
        assetCode: string;
        assetIssuer?: string;
        amount: string;
        destination: string;
    }
    | {
        id: string;
        type: "INVOKE_CONTRACT";
        title: string;
        dapp: string;
        sourceAccount?: string;
    };
