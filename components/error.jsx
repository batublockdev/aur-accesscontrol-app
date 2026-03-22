export const horizonErrorMessages = {
    // 🔴 Transaction Errors
    tx_failed: "❌ La transacción falló.",
    tx_bad_seq: "🔢 Número de secuencia incorrecto firma la otra e intenta nuevamente.",
    tx_bad_auth: "🔐 Firma inválida o faltante.",
    tx_insufficient_balance: "💰 No tienes suficiente saldo.",
    tx_no_source_account: "👤 La cuenta de origen no existe.",
    tx_too_early: "⏳ La transacción aún no es válida.",
    tx_too_late: "⏰ La transacción expiró. Intenta nuevamente.",
    tx_missing_operation: "⚠️ La transacción no contiene operaciones.",
    tx_bad_auth_extra: "🔐 Firmas adicionales no válidas.",
    tx_internal_error: "⚠️ Error interno. Intenta más tarde.",

    // 🟡 Operation Errors
    op_no_destination: "📭 La cuenta destino no existe.",
    op_underfunded: "💸 Fondos insuficientes para completar la operación.",
    op_low_reserve: "🏦 Saldo insuficiente para mantener la cuenta activa.",
    op_no_trust: "🤝 No tienes confianza (trustline) para este activo.",
    op_not_authorized: "🚫 No estás autorizado para usar este activo.",
    op_line_full: "📈 El límite del activo fue alcanzado.",
    op_no_issuer: "🏭 El emisor del activo no existe.",
    op_invalid_limit: "⚠️ Límite de trustline inválido.",

    // 🔵 Payment Errors
    payment_malformed: "⚠️ Pago mal formado.",
    payment_underfunded: "💸 No tienes suficiente saldo para enviar.",
    payment_src_no_trust: "🤝 No puedes enviar este activo.",
    payment_src_not_authorized: "🚫 No estás autorizado para enviar este activo.",
    payment_no_destination: "📭 El destinatario no existe.",
    payment_no_trust: "🤝 El destinatario no acepta este activo.",
    payment_not_authorized: "🚫 El destinatario no está autorizado.",
    payment_line_full: "📈 El destinatario alcanzó su límite.",
    payment_no_issuer: "🏭 El activo no tiene emisor válido.",

    // 🟣 Path Payment Errors (DEX)
    path_payment_strict_send_underfunded: "💸 No tienes suficiente saldo.",
    path_payment_strict_send_no_destination: "📭 El destinatario no existe.",
    path_payment_strict_send_no_trust: "🤝 El destinatario no acepta el activo.",
    path_payment_strict_send_too_few_offers: "📉 No hay suficiente liquidez para el intercambio.",
    path_payment_strict_send_over_sendmax: "⚠️ El monto excede el máximo permitido.",

    // 🟢 Trustline Errors
    change_trust_invalid_limit: "⚠️ Límite inválido para el activo.",
    change_trust_low_reserve: "🏦 No tienes suficiente XLM para abrir la línea de confianza.",
    change_trust_self_not_allowed: "🚫 No puedes crear confianza contigo mismo.",

    // ⚪ Account Errors
    create_account_already_exists: "👤 La cuenta ya existe.",
    create_account_underfunded: "💸 No hay saldo suficiente para crear la cuenta.",
};