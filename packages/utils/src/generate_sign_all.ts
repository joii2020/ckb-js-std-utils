import * as bindings from "@ckb-js-std/bindings";
import { HighLevel, HasherCkb, numToBytes } from "@ckb-js-std/core";

import * as tx_utils from "./tx_utils";

// https://github.com/nervosnetwork/ckb-auth/blob/main/ckb-auth-rs/src/generate_sighash_all.rs

export function generateSignAll(): ArrayBuffer {
    let hasher = new HasherCkb();

    hasher.update(bindings.loadTxHash());
    {

        let witness = HighLevel.loadWitnessArgs(0, bindings.SOURCE_GROUP_INPUT);
        let witnessLock = witness.lock;
        if (witnessLock == undefined) {
            throw "The lock in WitnessArgs was not found.";
        }

        witness.lock = new Uint8Array(witnessLock.byteLength).buffer;
        let witness_data = witness.toBytes();
        hasher.update(numToBytes(witness_data.byteLength, 8));
        hasher.update(witness.toBytes());
    }
    {
        // Digest witnesses that not covered by inputs.
        let inputs_len = tx_utils.getCellsLen(bindings.SOURCE_INPUT);
        for (let i = inputs_len; true; i++) {
            let witness;
            try {
                witness = HighLevel.loadWitness(i, bindings.SOURCE_INPUT);
            } catch (err: any) {
                if (err.errorCode === bindings.INDEX_OUT_OF_BOUND) {
                    break
                } else {
                    throw new Error(`generateSignAll error: ${err.message || err}`);
                }
            }
            hasher.update(numToBytes(witness.byteLength, 8));
            hasher.update(witness);
        }
    }
    return hasher.digest();
}