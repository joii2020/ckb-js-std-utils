import * as bindings from "@ckb-js-std/bindings";
import { HighLevel, log } from "@ckb-js-std/core";


export function generate_sign_all(): ArrayBuffer {
    let tx_hash = bindings.loadTxHash();

    return tx_hash;
}